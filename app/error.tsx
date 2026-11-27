// 画面の処理で失敗したときに、エラー案内と再試行の入口を表示するファイルです。

"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

// 表示する画面の構造を組み立てる。
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="login-shell">
    <section className="login-card" aria-labelledby="page-error-title">
      <div className="login-icon"><AlertCircle size={25} /></div>
      <h1 id="page-error-title">画面を読み込めませんでした</h1>
      <p>通信や一時的なエラーが原因の可能性があります。接続を確認して、もう一度お試しください。</p>
      <Button onClick={reset}><RefreshCw size={16} />もう一度読み込む</Button>
      <a href="/" className="source-link">ダッシュボードへ戻る</a>
    </section>
  </main>;
}
