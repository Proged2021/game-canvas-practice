// 指定したワークスペースの拡張機能管理画面を開くファイルです。

import { notFound } from "next/navigation";
import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { principalForUser } from "@/lib/account-principal";
import { getMembership } from "@/lib/db";
import { WorkspaceExtensions } from "@/components/workspace-extensions";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

// ExtensionsPageの中で行うこと。
// ・ログインを確認して利用者情報を受け取る。
// ・利用者を権限判定に使うアカウント情報へ変換する。
// ・表示する画面の構造を組み立てる。
export default async function ExtensionsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // ログインを確認して利用者情報を受け取る。得られた値をidentityに入れる。
  const identity = await requireChatGPTUser(`/w/${encodeURIComponent(slug)}/extensions`);
  // 利用者を権限判定に使うアカウント情報へ変換する。得られた値をuserに入れる。
  const user = await principalForUser(identity);
  const membership = await getMembership(slug, user.accountKey);
  if (!membership) notFound();
  return <main className="extensions-page">
    <div className="extensions-page-topbar"><a href={`/w/${encodeURIComponent(slug)}`}><ArrowLeft size={16} /><span>{membership.name}に戻る</span></a></div>
    <div className="extensions-page-content">
      <header><p>ワークスペースを、もっと便利に。</p><h1>拡張機能</h1><p>使いたい機能を選んで追加すると、このワークスペースから利用できます。</p></header>
      <WorkspaceExtensions slug={slug} presentation="page" />
    </div>
  </main>;
}
