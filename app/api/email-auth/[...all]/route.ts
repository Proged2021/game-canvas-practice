// メール認証のURLに届くリクエストを、入力を検査する処理へ渡す。
import { emailAuthReady, getEmailAuth } from "@/lib/email-auth";
import { handleEmailAuth } from "@/lib/email-auth-handler";
import { SITE_ORIGIN } from "@/lib/site-urls";

// 本番のURL、設定の確認方法、検査後に呼び出す認証処理をひとまとめに渡す。
const handle = (request: Request) => handleEmailAuth(request, { origin: SITE_ORIGIN, ready: emailAuthReady, handler: forwarded => getEmailAuth().handler(forwarded) });
// 確認リンクを開くときはGET、フォームから手続きを送るときはPOSTを使う。
export const GET = handle;
export const POST = handle;
