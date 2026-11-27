// メールの再設定リンクを開いた人から、新しいパスワードを受け取る。
"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emailAuthRequest } from "@/components/email-login-form";
// トークンと入力の状態を持ち、変更が成功したらログイン画面へ案内する。
export function EmailPasswordReset({ ready }: { ready: boolean }) {
  // tokenは再設定を許可する一時的な値。nullはURLを読む前、空文字は使える値がない状態。
  const [token, setToken] = useState<string | null>(null), [busy, setBusy] = useState(false), [done, setDone] = useState(false), [error, setError] = useState("");
  // useRefに読み取り済みかどうかを記録し、エフェクトが再実行されても読み直さない。
  const tokenRead = useRef(false);
  // ブラウザーでURLから値を取り出し、画面で保持したあとにアドレス欄から消す。
  useEffect(() => {
    if (tokenRead.current) return;
    tokenRead.current = true;
    const url = new URL(window.location.href); setToken(url.searchParams.get("token") || "");
    window.history.replaceState(null, "", "/reset-password");
  }, []);
  /* 新旧の状態を切り替える処理:
   * 2つの入力が同じなら、トークンと新しいパスワードをAPIへ送る。
   * 成功したら入力欄とトークンを消し、完了表示に切り替える。
   */
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!token || !ready || busy) return;
    const form = event.currentTarget, data = new FormData(form), password = String(data.get("password") || "");
    // 確認欄が一致しない場合は、画面にエラーを出して送信を止める。
    if (password !== data.get("confirm")) { setError("2つのパスワードが一致しません。"); return; }
    setBusy(true); setError("");
    try { await emailAuthRequest("reset-password", { token, newPassword: password }); setToken(""); form.reset(); setDone(true); }
    catch { setError("再設定できませんでした。リンクの期限が切れている場合は、再設定メールをもう一度送ってください。"); }
    finally { setBusy(false); }
  }
  return <main className="login-shell"><section className="login-card email-auth-card"><h1>パスワードを再設定</h1>
    {/* 変更が終わっていれば完了メッセージ、途中であれば入力フォームを表示する。 */}
    {done ? <p role="status">パスワードを変更しました。新しいパスワードでログインしてください。</p> : <>
      {(!ready || token === "") && <p role="alert">このリンクは利用できません。ログイン画面から再設定メールを送り直してください。</p>}
      {error && <p role="alert" className="email-auth-error">{error}</p>}
      <form onSubmit={submit}><fieldset disabled={!ready || !token || busy}>
        <label htmlFor="reset-new-password">新しいパスワード<Input id="reset-new-password" name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} /></label>
        <label htmlFor="reset-confirm-password">新しいパスワードの確認<Input id="reset-confirm-password" name="confirm" type="password" autoComplete="new-password" required minLength={12} maxLength={128} /></label>
        <small>12〜128文字で設定してください。</small><Button className="primary-action" type="submit">{busy ? "変更中…" : "パスワードを変更"}</Button>
      </fieldset></form>
    </>}
    <a href="/login">ログイン画面へ</a>
  </section></main>;
}
