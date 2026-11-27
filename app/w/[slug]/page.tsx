// URLで指定されたワークスペースの編集画面を開くファイルです。

import { notFound } from "next/navigation";
import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { principalForUser } from "@/lib/account-principal";
import { getMembership, loadWorkspaceData } from "@/lib/db";
import { WorkspaceClient, type WorkspaceData } from "@/components/workspace-client";
import { cleanupExpiredScenes } from "@/lib/scene-deletion";
export const dynamic = "force-dynamic";
// WorkspacePageの中で行うこと。
// ・ログインを確認して利用者情報を受け取る。
// ・利用者を権限判定に使うアカウント情報へ変換する。
// ・条件に合う要素があるか調べる。
export default async function WorkspacePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ scene?: string }> }) {
  const { slug } = await params;
  // ログインを確認して利用者情報を受け取る。得られた値をidentityに入れる。
  const identity = await requireChatGPTUser(`/w/${slug}`);
  // 利用者を権限判定に使うアカウント情報へ変換する。得られた値をuserに入れる。
  const user = await principalForUser(identity);
  const membership = await getMembership(slug, user.accountKey);
  if (!membership) notFound();
  await cleanupExpiredScenes(membership.workspace_id);
  const initialData: WorkspaceData = await loadWorkspaceData(membership);
  const requestedScene = (await searchParams).scene;
  const initialSceneId = requestedScene && initialData.scenes.some((scene) => scene.id === requestedScene)
    ? requestedScene
    : undefined;
  return <WorkspaceClient slug={slug} initialData={initialData} initialSceneId={initialSceneId} />;
}
