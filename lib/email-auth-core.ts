// 認証ライブラリに、メール確認・パスワード・セッションの方針を渡す。
import { betterAuth, type BetterAuthOptions } from "better-auth";

// 確認メール・再設定メールに共通して必要な情報をまとめた型。
export type AuthEmail = { to: string; url: string; purpose: "verify" | "reset" };
type EmailAuthOptions = {
  database: BetterAuthOptions["database"];
  secret: string;
  origin: string;
  send: (mail: AuthEmail) => Promise<void>;
};
// 画面やAPIの動作を、ライブラリに渡す設定としてまとめる。
function buildEmailAuth(options: EmailAuthOptions) {
  return betterAuth({
    appName: "Game Canvas",
    baseURL: options.origin,
    basePath: "/api/email-auth",
    secret: options.secret,
    database: options.database,
    trustedOrigins: [options.origin],
    // パスワードの長さ、事前のメール確認、再設定時のセッション解除を決める。
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      requireEmailVerification: true,
      autoSignIn: false,
      resetPasswordTokenExpiresIn: 30 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => options.send({ to: user.email, url, purpose: "reset" }),
    },
    // 登録後に確認メールを送る。リンクの有効期限は1時間。
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: false,
      autoSignInAfterVerification: false,
      expiresIn: 60 * 60,
      sendVerificationEmail: async ({ user, url }) => options.send({ to: user.email, url, purpose: "verify" }),
    },
    // ログインを維持する期間を設定し、セッションはサーバー側で確かめる。
    session: {
      expiresIn: 7 * 24 * 60 * 60,
      updateAge: 24 * 60 * 60,
      cookieCache: { enabled: false },
    },
    account: { accountLinking: { enabled: false } },
    // 一定時間内の試行回数を制限し、その回数をデータベースに保存する。
    rateLimit: {
      enabled: true, storage: "database", window: 60, max: 60,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 3 },
        "/request-password-reset": { window: 60, max: 3 },
        "/send-verification-email": { window: 60, max: 3 },
      },
    },
    // 認証用Cookieの名前と、ブラウザーで扱うときの条件を設定する。
    advanced: {
      useSecureCookies: options.origin.startsWith("https:"),
      cookiePrefix: "game-canvas-email",
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax", path: "/" },
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
    telemetry: { enabled: false },
    logger: { disabled: true },
  });
}

// メール送信の結果を追跡できるよう、認証ライブラリの処理を包む。
export function createEmailAuth(options: EmailAuthOptions) {
  const auth = buildEmailAuth(options);
  return {
    ...auth,
    // ライブラリがメール送信の失敗を記録だけで終えた場合も、画面に成功と返さない。
    // 送信結果は要求ごとに持ち、同時に処理する別の利用者とは共有しない。
    handler: async (request: Request) => {
      const deliveries: Promise<void>[] = [];
      const scoped = buildEmailAuth({ ...options, send: mail => {
        const delivery = options.send(mail); deliveries.push(delivery); return delivery;
      } });
      const response = await scoped.handler(request);
      // そのリクエストで開始したメール送信をすべて待ち、成否をまとめて受け取る。
      const outcomes = await Promise.allSettled(deliveries);
      if (outcomes.some(result => result.status === "rejected")) {
        await response.body?.cancel();
        return Response.json({ code: "EMAIL_DELIVERY_FAILED", message: "確認メールを送信できませんでした。時間をおいて再送してください。" }, { status: 503 });
      }
      return response;
    },
  };
}
