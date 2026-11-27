// 登録、メール確認、パスワード再設定、セッションとD1保存の動作を検証する。

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { memoryAdapter } from "better-auth/adapters/memory";
import { createEmailAuth, type AuthEmail } from "../lib/email-auth-core.ts";
import { handleEmailAuth } from "../lib/email-auth-handler.ts";
import { emailLoginReturnTo } from "../lib/email-login-navigation.ts";
import { sendAuthEmail } from "../lib/email-delivery.ts";
import { drizzle } from "drizzle-orm/d1";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { emailAuthUser, emailAuthSession, emailAuthAccount, emailAuthVerification, emailAuthRateLimit } from "../db/email-auth-schema.ts";
import ts from "typescript";
import vm from "node:vm";
import { webcrypto } from "node:crypto";

const origin = "https://game-canvas.app", password = "Synthetic-Password-12345";
// fixtureはdeliveryFailsを受け取り、returnに書いた結果を呼び出し元へ渡す。
function fixture(deliveryFails = false) {
  const database: Record<string, any[]> = { user: [], session: [], account: [], verification: [], rateLimit: [] };
  const mails: AuthEmail[] = [];
  const auth = createEmailAuth({ database: memoryAdapter(database), secret: "synthetic-test-only-secret-which-is-not-used-in-production", origin,
    send: async mail => { if (deliveryFails) throw new Error("synthetic delivery failure"); mails.push(mail); } });
  function request(endpoint: string, body?: unknown, cookie?: string, requestOrigin = origin) {
    return auth.handler(new Request(`${origin}/api/email-auth/${endpoint}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { ...(body === undefined ? {} : { "Content-Type": "application/json", Origin: requestOrigin }),
        "cf-connecting-ip": "203.0.113.7", ...(cookie ? { cookie } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }));
  }
  async function registered() {
    const response = await request("sign-up/email", { email: "tester@proton.me", name: "テスト", password, callbackURL: "/login?verified=1" });
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal(mails.length, 1);
    return response;
  }
  async function verified() { await registered(); const response = await auth.handler(new Request(mails[0].url)); assert.equal(response.status, 302); }
  return { auth, request, registered, verified, mails, database };
}
// 各要素を変換して新しい配列を作る。
function cookies(response: Response) { return response.headers.getSetCookie().map(c => c.split(";", 1)[0]).join("; "); }

test("proton.me registration requires email verification and never stores a plain password", async () => {
  const f = fixture(); const response = await f.registered();
  assert.equal(response.headers.get("set-cookie"), null);
  assert.equal(f.database.user[0].email, "tester@proton.me");
  assert.equal(f.database.user[0].emailVerified, false);
  assert.notEqual(f.database.account[0].password, password);
  assert.ok(f.database.account[0].password.length > 50);
  const denied = await f.request("sign-in/email", { email: "tester@proton.me", password });
  assert.equal(denied.status, 403); assert.equal(denied.headers.get("set-cookie"), null);
});
test("a verified proton.me account can sign in with a secure HttpOnly cookie and sign out", async () => {
  const f = fixture(); await f.verified();
  const response = await f.request("sign-in/email", { email: "tester@proton.me", password, rememberMe: false });
  assert.equal(response.status, 200, await response.clone().text());
  const header = response.headers.get("set-cookie")!;
  assert.match(header, /HttpOnly/i); assert.match(header, /Secure/i); assert.match(header, /SameSite=Lax/i);
  const cookie = cookies(response), session = await f.request("get-session", undefined, cookie);
  assert.equal(((await session.json()) as { user: { emailVerified: boolean } }).user.emailVerified, true);
  assert.equal((await f.request("sign-out", {}, cookie)).status, 200);
  assert.equal(await (await f.request("get-session", undefined, cookie)).json(), null);
});
test("verification cannot be forged by adding a client supplied verified field", async () => {
  const f = fixture(); await f.request("sign-up/email", { email: "tester@proton.me", name: "Test", password, emailVerified: true });
  assert.equal(f.database.user[0].emailVerified, false);
});
test("password reset replaces the password, revokes existing sessions and cannot be replayed", async () => {
  const f = fixture(); await f.verified();
  const signedIn = await f.request("sign-in/email", { email: "tester@proton.me", password }), cookie = cookies(signedIn);
  assert.equal((await f.request("request-password-reset", { email: "tester@proton.me", redirectTo: "/reset-password" })).status, 200);
  const reset = f.mails.find(m => m.purpose === "reset")!; assert.ok(reset);
  const redirect = await f.auth.handler(new Request(reset.url));
  const token = new URL(redirect.headers.get("location")!, origin).searchParams.get("token"); assert.ok(token);
  const newPassword = "Different-Synthetic-Password-9876";
  assert.equal((await f.request("reset-password", { token, newPassword })).status, 200);
  assert.equal(await (await f.request("get-session", undefined, cookie)).json(), null);
  assert.notEqual((await f.request("reset-password", { token, newPassword: password })).status, 200);
  assert.notEqual((await f.request("sign-in/email", { email: "tester@proton.me", password })).status, 200);
  assert.equal((await f.request("sign-in/email", { email: "tester@proton.me", password: newPassword })).status, 200);
});
test("wrong passwords and cross-origin login are rejected", async () => {
  const f = fixture(); await f.verified();
  assert.notEqual((await f.request("sign-in/email", { email: "tester@proton.me", password: "wrong-password-123" })).status, 200);
  assert.equal((await f.request("sign-in/email", { email: "tester@proton.me", password }, undefined, "https://other.example")).status, 403);
});
test("repeated failed sign-ins are rate limited using the shared adapter", async () => {
  const f = fixture(); let status = 0;
  for (let i = 0; i < 7; i++) status = (await f.request("sign-in/email", { email: "nobody@proton.me", password })).status;
  assert.equal(status, 429); assert.ok(f.database.rateLimit.length);
});
test("short passwords are rejected before any account is accepted", async () => {
  const f = fixture(); const response = await f.request("sign-up/email", { name: "Test", email: "tester@proton.me", password: "short" });
  assert.notEqual(response.status, 200); assert.equal(f.database.user.length, 0);
});
test("a failed verification delivery does not report a completed registration", async () => {
  const f = fixture(true); const response = await f.request("sign-up/email", { name: "Test", email: "tester@proton.me", password });
  assert.ok(response.status >= 500);
});
test("API rejects cross-site requests, missing CSRF, unknown endpoints and oversized input", async () => {
  let dispatched = 0;
  const options = { origin, ready: () => true, handler: async () => { dispatched++; return Response.json({ ok: true }); } };
  const request = (endpoint: string, body = "{}", extra: Record<string, string> = {}) => new Request(origin + "/api/email-auth/" + endpoint, {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json", "X-Plotline-Csrf": "email-auth", ...extra }, body });
  assert.equal((await handleEmailAuth(request("sign-in/email", "{}", { Origin: "https://other.example" }), options)).status, 403);
  assert.equal((await handleEmailAuth(request("sign-in/email", "{}", { "X-Plotline-Csrf": "" }), options)).status, 403);
  assert.equal((await handleEmailAuth(request("admin/create-user"), options)).status, 404);
  assert.equal((await handleEmailAuth(request("sign-up/email", "x".repeat(16_385)), options)).status, 413);
  assert.equal(dispatched, 0);
});
test("missing mail configuration is reported before dispatch and secrets never enter error responses", async () => {
  const request = new Request(origin + "/api/email-auth/sign-up/email", { method: "POST" });
  const response = await handleEmailAuth(request, { origin, ready: () => false, handler: async () => { throw Error("must not dispatch"); } });
  assert.equal(response.status, 503); assert.equal(((await response.json()) as { code: string }).code, "EMAIL_AUTH_NOT_READY");
  const safe = await handleEmailAuth(new Request(origin + "/api/email-auth/get-session"), { origin, ready: () => true, handler: async () => { throw Error("synthetic-secret-must-not-leak"); } });
  assert.equal(safe.status, 503); assert.doesNotMatch(await safe.text(), /synthetic-secret/);
});
test("mail is sent to the proton.me recipient through the server and provider failures reject", async () => {
  let received: any;
  const config = { apiKey: "test-only-key", from: "Game Canvas <noreply@example.com>", origin };
  await sendAuthEmail(config, { to: "tester@proton.me", purpose: "verify", url: origin + "/api/email-auth/verify-email?token=synthetic" }, async (url, init) => {
    assert.equal(url, "https://api.resend.com/emails"); received = JSON.parse(String(init?.body)); return Response.json({ id: "synthetic" });
  });
  assert.deepEqual(received.to, ["tester@proton.me"]); assert.match(received.text, /Game Canvas/);
  await assert.rejects(sendAuthEmail(config, { to: "tester@proton.me", purpose: "verify", url: origin + "/verify" }, async () => new Response("private-provider-detail", { status: 500 })), /delivery failed/);
  await assert.rejects(sendAuthEmail(config, { to: "tester@proton.me", purpose: "reset", url: "https://evil.example/reset" }, async () => { throw Error("must not send"); }), /Invalid authentication/);
});
test("return destinations remain on this application and cannot loop through auth APIs", () => {
  for (const value of ["https://evil.example", "//evil.example", "/\\evil.example", "/api/email-auth/sign-out", "/login", "/callback", null]) assert.equal(emailLoginReturnTo(value), "/");
  assert.equal(emailLoginReturnTo("/w/example?scene=one"), "/w/example?scene=one");
});
test("the additive SQLite migration preserves existing tables and enforces email uniqueness", async () => {
  const database = new DatabaseSync(":memory:"); database.exec("CREATE TABLE workspaces(id TEXT PRIMARY KEY, name TEXT); INSERT INTO workspaces VALUES ('existing','残す'); PRAGMA foreign_keys=ON;");
  database.exec(await readFile(new URL("../drizzle/0018_email_password_auth.sql", import.meta.url), "utf8"));
  assert.equal((database.prepare("SELECT name FROM workspaces").get() as any).name, "残す");
  // 準備したデータベース操作を実行する。
  database.prepare("INSERT INTO email_auth_users(id,name,email,created_at,updated_at) VALUES(?,?,?,?,?)").run("one", "Test", "tester@proton.me", 1, 1);
  assert.throws(() => database.prepare("INSERT INTO email_auth_users(id,name,email,created_at,updated_at) VALUES(?,?,?,?,?)").run("two", "Test", "tester@proton.me", 1, 1), /UNIQUE/);
  database.close();
});

test("the actual Drizzle D1 adapter stores and reads verified email accounts with the new schema", async () => {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(await readFile(new URL("../drizzle/0018_email_password_auth.sql", import.meta.url), "utf8"));
  const prepare = (sql: string, values: any[] = []) => ({
    bind: (...next: any[]) => prepare(sql, next),
    raw: async () => sqlite.prepare(sql).all(...values).map(row => Object.values(row)),
    all: async () => ({ results: sqlite.prepare(sql).all(...values), success: true }),
    run: async () => { const result = sqlite.prepare(sql).run(...values); return { success: true, meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid) } }; },
  });
  const d1 = { prepare } as unknown as D1Database;
  const sent: AuthEmail[] = [];
  const auth = createEmailAuth({ origin, secret: "synthetic-d1-test-secret-not-used-in-production", send: async mail => { sent.push(mail); },
    database: drizzleAdapter(drizzle(d1), { provider: "sqlite", transaction: false, schema: { user: emailAuthUser, session: emailAuthSession, account: emailAuthAccount, verification: emailAuthVerification, rateLimit: emailAuthRateLimit } }) });
  const post = (endpoint: string, body: unknown) => auth.handler(new Request(`${origin}/api/email-auth/${endpoint}`, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.8" }, body: JSON.stringify(body) }));
  const signup = await post("sign-up/email", { email: "d1-test@proton.me", password, name: "D1 Test" });
  assert.equal(signup.status, 200, await signup.clone().text()); assert.equal(sent.length, 1);
  assert.equal((await auth.handler(new Request(sent[0].url))).status, 302);
  const login = await post("sign-in/email", { email: "d1-test@proton.me", password });
  assert.equal(login.status, 200, await login.clone().text());
  const session = await auth.handler(new Request(origin + "/api/email-auth/get-session", { headers: { cookie: cookies(login), "cf-connecting-ip": "203.0.113.8" } }));
  assert.equal(((await session.json()) as any).user.email, "d1-test@proton.me");
  assert.equal((sqlite.prepare("SELECT COUNT(*) AS n FROM email_auth_sessions").get() as any).n, 1);
  assert.ok((sqlite.prepare("SELECT COUNT(*) AS n FROM email_auth_rate_limits").get() as any).n > 0);
  sqlite.close();
});

test("email accounts have a distinct identity namespace and cannot claim legacy ownership by email", async () => {
  const source = await readFile(new URL("../lib/account-principal.ts", import.meta.url), "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  let databaseCalls = 0;
  const context = vm.createContext({ exports: {}, crypto: webcrypto, TextEncoder, btoa,
    require: (name: string) => name === "cloudflare:workers" ? { env: { TOKEN_ENCRYPTION_KEY: "test-only-account-key-secret" } }
      : { db: () => { databaseCalls++; throw Error("must not claim legacy ownership"); } } });
  vm.runInContext(js, context);
  const user = { userId: "identical-id", email: "naoki.takehara111@gmail.com" };
  const chatGPTKey = await context.exports.deriveAccountKey(user);
  const emailKey = await context.exports.deriveAccountKey({ ...user, provider: "email" });
  assert.notEqual(chatGPTKey, emailKey);
  await context.exports.principalForUser({ ...user, provider: "email" });
  assert.equal(databaseCalls, 0);
});
