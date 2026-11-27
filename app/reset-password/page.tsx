// 再設定のURLを受け持ち、パスワードを入力する画面を表示する。
import type { Metadata } from "next";
import { emailAuthReady } from "@/lib/email-auth";
import { EmailPasswordReset } from "@/components/email-password-reset";
export const dynamic = "force-dynamic";
// 再設定ページを検索結果に載せず、リンク元のURLを送らないようにする。
export const metadata: Metadata = { title: "パスワードの再設定 | Game Canvas", robots: { index: false, follow: false }, referrer: "no-referrer" };
// サーバーでは設定の有無を調べる。再設定用トークンは画面側がURLから読む。
export default function ResetPasswordPage() { return <EmailPasswordReset ready={emailAuthReady()} />; }
