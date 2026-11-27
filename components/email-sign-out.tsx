// ダッシュボードで、ログイン方法に応じたログアウト操作を表示する。
"use client";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { chatGPTSignOutPath } from "@/lib/chatgpt-identity";

// ChatGPTログインはリンク、メールログインはAPIを呼ぶボタンでログアウトする。
export function EmailSignOut({ path }: { path: string }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  // メール用APIのパス以外は、既存のChatGPTログアウト用リンクを使う。
  if (path !== "/api/email-auth/sign-out") return <a href={path} title="ログアウト" aria-label="ログアウト"><LogOut size={16} /></a>;
  return <span>
    <button type="button" className="email-signout-button" disabled={busy} aria-label="ログアウト" onClick={async () => {
      // 同じボタンを繰り返し押せないようにし、前回のエラー表示を消す。
      setBusy(true); setError("");
      try {
        // POSTでサーバー側のメールセッションを終了する。
        const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "X-Plotline-Csrf": "email-auth" }, body: "{}", cache: "no-store" });
        if (!response.ok) throw new Error();
        // 続けてChatGPT側のセッションも閉じるルートを開き、トップへ戻る。
        window.location.assign(chatGPTSignOutPath("/"));
      } catch { setError("ログアウトできませんでした。もう一度お試しください。"); setBusy(false); }
    }}><LogOut size={16} /></button>
    {error && <span role="alert">{error}</span>}
  </span>;
}
