// メールログインのURLを受け持ち、画面に必要な情報をサーバーで用意する。
import type { Metadata } from "next";
import { emailAuthReady } from "@/lib/email-auth";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { emailLoginReturnTo } from "@/lib/email-login-navigation";
import { EmailLoginForm } from "@/components/email-login-form";
// ログイン画面は、リクエストごとのURLの値を使って組み立てる。
export const dynamic = "force-dynamic";
// 検索結果に載せず、リンクを開いた元のURLを送らないようにする。
export const metadata: Metadata = { title: "メールでログイン | Game Canvas", robots: { index: false, follow: false }, referrer: "no-referrer" };
/* 処理順:
1. URLから確認結果とログイン後の移動先を受け取る。
2. 移動先をサイト内のパスに絞る。
3. メール送信の設定状況とURLの情報をフォームに渡す。
*/
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string; verified?: string; error?: string }> }) {
  // クエリが使えるまで待ち、安全な移動先を先に決める。
  const query = await searchParams, returnTo = emailLoginReturnTo(query.returnTo);
  // 確認リンクにエラーがある場合は、確認済みの案内を表示しない。
  return <EmailLoginForm ready={emailAuthReady()} returnTo={returnTo} chatGPTPath={chatGPTSignInPath(returnTo)} verified={query.verified === "1" && !query.error} linkError={Boolean(query.error)} />;
}
