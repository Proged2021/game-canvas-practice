// ログイン利用者を、ワークスペースの権限判定に使うアカウントキーへ変換する。
import { env } from "cloudflare:workers";
import type { ChatGPTUser } from "@/lib/chatgpt-identity";
import { db } from "@/lib/db";

const LEGACY_OWNER_EMAIL = "naoki.takehara111@gmail.com";
const LEGACY_OWNER_SLUG = "workspace-06908b60-3df";

// AccountPrincipalで扱う項目を定義する。主な項目はaccountKey。
export type AccountPrincipal = { accountKey: string };

// 文字列の前後にある空白を取り除く。
function normalizeEmail(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

// 文字列の前後にある空白を取り除く。
export async function deriveAccountKey(user: ChatGPTUser): Promise<string> {
  const secret = env.TOKEN_ENCRYPTION_KEY;
  // 「!secret」の場合は、処理を続けずにエラーを出す。
  if (!secret) throw new Error("Account identity secret is unavailable");
  // ログイン方法ごとに区別できる文字列を組み立ててから、アカウントキーに変換する。
  const identity = user.provider === "email" && user.userId
    ? `email-password-user-id:${user.userId}`
    : user.userId?.trim()
    ? `chatgpt-user-id:${user.userId.trim()}`
    : `chatgpt-email:${normalizeEmail(user.email)}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`plotline-account-v1:${identity}`),
  );
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

// migrateLegacyOwnerの中で行うこと。
// ・SQLの指定位置へ値を渡す。
// ・実行するSQLを準備する。
// ・複数のデータベース操作をまとめて実行する。
async function migrateLegacyOwner(user: ChatGPTUser, accountKey: string) {
  // 旧データの所有者を引き継ぐ処理の対象は、従来のChatGPTログインだけ。
  if (user.provider === "email") return;
  // 「normalizeEmail(user.email) !== LEGACY_OWNER_EMAIL」の場合は、ここで結果を返して後続の処理に進まない。
  if (normalizeEmail(user.email) !== LEGACY_OWNER_EMAIL) return;
  const database = db();
  const completed = await database
    .prepare(
      "SELECT migrated_account_key FROM owner_identity_migrations WHERE workspace_slug=?1",
    )
    .bind(LEGACY_OWNER_SLUG)
    .first<{ migrated_account_key: string }>();
  // 「completed」の場合は、ここで結果を返して後続の処理に進まない。
  if (completed) return;

  const opaque = `account:${accountKey}`;
  await database.batch([
    database
      .prepare(
        `INSERT OR IGNORE INTO account_memberships (workspace_id,account_key,role)
         SELECT id,?1,'owner' FROM workspaces
         WHERE lower(owner_email)=?3 OR EXISTS (
           SELECT 1 FROM members m WHERE m.workspace_id=workspaces.id AND lower(m.email)=?3 AND m.role='owner'
         )`,
      )
      .bind(accountKey, LEGACY_OWNER_SLUG, LEGACY_OWNER_EMAIL),
    database
      .prepare(
        `UPDATE workspaces SET owner_email=?1 WHERE lower(owner_email)=?3 OR id IN (
          SELECT workspace_id FROM account_memberships WHERE account_key=?4 AND role='owner'
        )`,
      )
      .bind(opaque, LEGACY_OWNER_SLUG, LEGACY_OWNER_EMAIL, accountKey),
    database
      .prepare("DELETE FROM workspace_invitations WHERE workspace_id IN (SELECT workspace_id FROM account_memberships WHERE account_key=?1 AND role='owner')")
      .bind(accountKey),
    database
      .prepare("DELETE FROM members WHERE workspace_id IN (SELECT workspace_id FROM account_memberships WHERE account_key=?1 AND role='owner')")
      .bind(accountKey),
    database
      .prepare(
        "UPDATE scenes SET updated_by=?1 WHERE workspace_id IN (SELECT workspace_id FROM account_memberships WHERE account_key=?3 AND role='owner')",
      )
      .bind(opaque, LEGACY_OWNER_SLUG, accountKey),
    database
      .prepare(
        "UPDATE confluence_connections SET updated_by=?1 WHERE workspace_id IN (SELECT workspace_id FROM account_memberships WHERE account_key=?3 AND role='owner')",
      )
      .bind(opaque, LEGACY_OWNER_SLUG, accountKey),
    database
      .prepare("DELETE FROM oauth_states WHERE workspace_id IN (SELECT workspace_id FROM account_memberships WHERE account_key=?1 AND role='owner')")
      .bind(accountKey),
    database
      .prepare(
        `INSERT OR IGNORE INTO owner_identity_migrations (workspace_slug,migrated_account_key)
         SELECT ?1,?2 WHERE EXISTS (
           SELECT 1 FROM account_memberships m JOIN workspaces w ON w.id=m.workspace_id
           WHERE w.slug=?1 AND m.account_key=?2 AND m.role='owner'
         )`,
      )
      .bind(LEGACY_OWNER_SLUG, accountKey),
  ]);
}

// principalForUserはuserを受け取り、returnに書いた結果を呼び出し元へ渡す。
export async function principalForUser(
  user: ChatGPTUser,
): Promise<AccountPrincipal> {
  const accountKey = await deriveAccountKey(user);
  await migrateLegacyOwner(user, accountKey);
  return { accountKey };
}
