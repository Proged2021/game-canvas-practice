// 認証ライブラリに本番のデータベースとメール送信をつなぎ、現在の利用者を取り出す。
import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { emailAuthUser, emailAuthSession, emailAuthAccount, emailAuthVerification, emailAuthRateLimit } from "@/db/email-auth-schema";
import { createEmailAuth } from "@/lib/email-auth-core";
import { sendAuthEmail } from "@/lib/email-delivery";
import { SITE_ORIGIN } from "@/lib/site-urls";

// 認証用の秘密値・送信キー・送信元の3つがそろっているか確認する。
export function emailAuthReady() {
  return Boolean(env.EMAIL_AUTH_SECRET && env.RESEND_API_KEY && env.EMAIL_FROM);
}
/* Workersの環境変数を読む。
 * データを保存するD1と、Resendで確認メールを送る処理をライブラリに渡す。
 */
export function getEmailAuth() {
  if (!env.EMAIL_AUTH_SECRET) throw new Error("Email authentication is not configured");
  const database = drizzle(env.DB);
  return createEmailAuth({
    origin: SITE_ORIGIN, secret: env.EMAIL_AUTH_SECRET,
    // ライブラリが使う保存先の名前と、実際に用意したテーブルを対応づける。
    database: drizzleAdapter(database, {
      provider: "sqlite", transaction: false,
      schema: { user: emailAuthUser, session: emailAuthSession, account: emailAuthAccount, verification: emailAuthVerification, rateLimit: emailAuthRateLimit },
    }),
    // 登録確認や再設定のメールが必要になったときだけ、この関数が呼ばれる。
    send: mail => {
      if (!emailAuthReady()) throw new Error("Email delivery is not configured");
      return sendAuthEmail({ apiKey: env.RESEND_API_KEY!, from: env.EMAIL_FROM!, origin: SITE_ORIGIN }, mail);
    },
  });
}
// ブラウザーから受け取ったCookieを手がかりに、確認済みの利用者を調べる。
export async function getEmailUser(requestHeaders: Headers) {
  if (!env.EMAIL_AUTH_SECRET || !requestHeaders.get("cookie")?.includes("game-canvas-email")) return null;
  // Cookieの文字列だけで判断せず、認証ライブラリでセッションの有効性を確認する。
  const session = await getEmailAuth().api.getSession({ headers: requestHeaders });
  if (!session?.user.emailVerified) return null;
  // アプリの既存処理で使える形にし、メールでログインしたことをproviderで示す。
  return { email: session.user.email, userId: session.user.id, provider: "email" as const };
}
