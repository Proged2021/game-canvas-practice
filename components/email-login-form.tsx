// メールでのログイン・登録・再設定メールの送信・確認メールの再送を担当する。
"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// 1つの画面で4種類の手続きを切り替える。modeにはこの4つの値だけが入る。
type Mode = "login" | "register" | "forgot" | "verify";
// 各モードに表示する見出し。画面では titles[mode] で取り出す。
const titles: Record<Mode, string> = { login: "メールでログイン", register: "アカウントを作成", forgot: "パスワードを忘れた方", verify: "確認メールを再送" };
/* フォームの内容を認証APIに送る。
 * 失敗した場合は理由に合う日本語を選び、呼び出し元へエラーとして返す。
 */
export async function emailAuthRequest(endpoint: string, body: unknown) {
  // endpointに手続きの名前が入る。専用ヘッダーはサーバー側でも確認する。
  const response = await fetch(`/api/email-auth/${endpoint}`, { method: "POST", credentials: "same-origin", cache: "no-store",
    headers: { "Content-Type": "application/json", "X-Plotline-Csrf": "email-auth" }, body: JSON.stringify(body) });
  if (!response.ok) {
    // JSONを読めない場合も扱えるように、失敗時は一度nullにする。
    const payload = await response.json().catch(() => null);
    // APIから返った値の形を確認してから、エラーの種類を取り出す。
    const code = payload && typeof payload === "object" && "code" in payload ? payload.code : null;
    const message = response.status === 429 ? "操作が続いています。少し待ってからお試しください。"
      : code === "EMAIL_NOT_VERIFIED" ? "先に確認メールのリンクを開いてください。届かない場合は、確認メールを再送できます。"
      : response.status >= 500 ? "手続きを完了できませんでした。時間をおいてもう一度お試しください。"
      : endpoint === "sign-in/email" ? "メールアドレスまたはパスワードを確認してください。"
      : "入力内容を確認してください。登録済みの方はログインかパスワードの再設定をご利用ください。";
    throw new Error(message);
  }
}
// ページから受け取った設定状況と確認結果をもとに、フォームの表示を組み立てる。
export function EmailLoginForm({ ready, returnTo, chatGPTPath, verified, linkError }: { ready: boolean; returnTo: string; chatGPTPath: string; verified: boolean; linkError: boolean }) {
  // modeは表示する手続き、busyは送信中かどうか。
  const [mode, setMode] = useState<Mode>("login"), [busy, setBusy] = useState(false);
  // 確認リンクを開いた直後は、URLから渡された結果に応じて案内を出す。
  const [error, setError] = useState(linkError ? "確認リンクが無効か、期限が切れています。確認メールを再送してください。" : "");
  const [notice, setNotice] = useState(verified ? "メールアドレスを確認できました。パスワードを入力してログインしてください。" : "");
  // 画面を切り替えたら、前の手続きで出た案内とエラーを消す。
  function changeMode(next: Mode) { setMode(next); setError(""); setNotice(""); }
  /* 送信の順番:
   * 1. 入力を取り出して確認する。
   * 2. 選ばれた手続きのAPIを呼ぶ。
   * 3. 移動または案内の表示を行い、最後に送信中の状態を解除する。
   */
  async function submit(event: FormEvent<HTMLFormElement>) {
    // 通常のフォーム送信でページが移動するのを止め、React側で処理する。
    event.preventDefault(); if (!ready || busy) return;
    // FormDataから入力を名前で取り出す。メールアドレスの前後の空白を除き、小文字にそろえる。
    const form = event.currentTarget, data = new FormData(form), email = String(data.get("email") || "").trim().toLowerCase();
    const password = String(data.get("password") || "");
    // 新規登録では2つのパスワードが一致したときだけ先へ進む。
    if (mode === "register" && password !== data.get("confirm")) { setError("2つのパスワードが一致しません。"); return; }
    // APIの応答を待つ間は、続けて送信されないようフォームを無効にする。
    setBusy(true); setError(""); setNotice("");
    try {
      // ログインが成功したら、サーバーで確認した移動先を開く。
      if (mode === "login") { await emailAuthRequest("sign-in/email", { email, password, rememberMe: false }); window.location.assign(returnTo); return; }
      // 登録確認、再設定、確認メール再送で、呼び出すAPIを切り替える。
      if (mode === "register") await emailAuthRequest("sign-up/email", { email, password, name: String(data.get("name") || "メンバー").trim(), callbackURL: "/login?verified=1" });
      else if (mode === "forgot") await emailAuthRequest("request-password-reset", { email, redirectTo: "/reset-password" });
      else await emailAuthRequest("send-verification-email", { email, callbackURL: "/login?verified=1" });
      // 入力欄を空にし、次に確認メールを開くように案内する。
      form.reset();
      setNotice(mode === "register" ? "登録確認メールを送信しました。メールのリンクを開いてからログインしてください。迷惑メールフォルダーもご確認ください。"
        : "対象となるアカウントがある場合はメールを送信します。受信箱と迷惑メールフォルダーをご確認ください。");
    } catch (e) { setError(e instanceof Error ? e.message : "通信に失敗しました。"); }
    // 成功・失敗にかかわらず、送信中の状態を解除する。
    finally { setBusy(false); }
  }
  return <main className="login-shell"><section className="login-card email-auth-card" aria-labelledby="email-auth-title">
    <p className="eyebrow">Game Canvas</p><h1 id="email-auth-title">{titles[mode]}</h1>
    <p>パスワードはGame Canvas専用のものを設定してください。</p>
    {!ready && <p role="status" className="email-auth-notice">メールログインは準備中です。現在は下の「ChatGPTでログイン」をご利用ください。</p>}
    {notice && <p role="status" className="email-auth-notice">{notice}</p>}
    {error && <p role="alert" className="email-auth-error">{error}</p>}
    {/* フォームの送信ボタンやEnterキーで、上のsubmitが呼ばれる。 */}
    <form onSubmit={submit}>
      {/* 送信中か、サーバーの設定がそろっていない間は入力と送信を止める。 */}
      <fieldset disabled={busy || !ready}>
        {/* 表示名とパスワードの確認は、新規登録のときだけ入力する。 */}
        {mode === "register" && <label htmlFor="email-auth-name">表示名<Input id="email-auth-name" name="name" autoComplete="nickname" required minLength={1} maxLength={80} /></label>}
        {/* placeholderは未入力のときだけ見える入力例。入力値とは別に扱われる。 */}
        <label htmlFor="email-auth-address">メールアドレス<Input id="email-auth-address" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="name@example.com" /></label>
        {(mode === "login" || mode === "register") && <label htmlFor="email-auth-password">パスワード<Input id="email-auth-password" name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={mode === "register" ? 12 : 1} maxLength={128} required />{mode === "register" && <small>12〜128文字で設定してください。</small>}</label>}
        {mode === "register" && <label htmlFor="email-auth-confirm">パスワードの確認<Input id="email-auth-confirm" name="confirm" type="password" autoComplete="new-password" required minLength={12} maxLength={128} /></label>}
        <Button type="submit" className="primary-action">{busy ? "手続き中…" : mode === "login" ? "ログイン" : mode === "register" ? "確認メールを送って登録" : "メールを送信"}</Button>
      </fieldset>
    </form>
    {/* 入力を送らず、次に表示する手続きだけを切り替える。 */}
    <nav aria-label="メールログインの手続き" className="email-auth-navigation">
      {mode !== "login" && <button type="button" disabled={busy} onClick={() => changeMode("login")}>ログインへ戻る</button>}
      {mode === "login" && <><button type="button" disabled={busy} onClick={() => changeMode("register")}>初めての方はアカウントを作成</button><button type="button" disabled={busy} onClick={() => changeMode("forgot")}>パスワードを忘れた方</button><button type="button" disabled={busy} onClick={() => changeMode("verify")}>確認メールを再送</button></>}
    </nav>
    <Button asChild variant="outline"><a href={chatGPTPath} target="_top">ChatGPTでログイン</a></Button>
    <small>メールで登録したアカウントは、ChatGPTのアカウントとは別になります。既存のワークスペースには、招待を受けて参加できます。</small>
    <a href="/">トップページへ戻る</a>
  </section></main>;
}
