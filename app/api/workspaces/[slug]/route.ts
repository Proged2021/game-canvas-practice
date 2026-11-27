// 指定したワークスペースの情報を返し、所有者からの削除要求を扱うファイルです。

import { authorizeWorkspace, requireApiUser } from "@/lib/auth";
import { loadWorkspaceData } from "@/lib/db";
import { cleanupExpiredScenes } from "@/lib/scene-deletion";
import { validateSameOriginJson } from "@/lib/request-security";
import {
  deleteWorkspaceGraph,
  getOwnedWorkspaceForDeletion,
  workspaceExists,
} from "@/lib/workspace-deletion";

// 呼び出し元へ返すJSON応答を作る。
const noStoreJson = (body: unknown, init?: ResponseInit) =>
  Response.json(body, {
    ...init,
    headers: { ...init?.headers, "cache-control": "no-store" },
  });

// GETの中で行うこと。
// ・ワークスペースへの参加と必要な権限を確認する。
// ・呼び出し元へ返すJSON応答を作る。
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  // ワークスペースへの参加と必要な権限を確認する。得られた値をauthに入れる。
  const auth = await authorizeWorkspace(slug);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  await cleanupExpiredScenes(auth.membership.workspace_id);
  return Response.json(await loadWorkspaceData(auth.membership));
}

// APIを呼ぶ利用者のログインを確認する。
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  // APIを呼ぶ利用者のログインを確認する。得られた値をauthに入れる。
  const auth = await requireApiUser();
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  // 「!validateSameOriginJson(request, "delete-workspace")」の場合は、ここで結果を返して後続の処理に進まない。
  if (!validateSameOriginJson(request, "delete-workspace")) {
    return noStoreJson(
      { error: "安全確認に失敗しました。画面を再読み込みしてお試しください" },
      { status: 403 },
    );
  }

  const { slug } = await params;
  const ownedWorkspace = await getOwnedWorkspaceForDeletion(
    slug,
    auth.user.accountKey,
  );
  if (!ownedWorkspace) {
    if (await workspaceExists(slug)) {
      return noStoreJson(
        { error: "ワークスペースを削除できるのはオーナーだけです" },
        { status: 403 },
      );
    }
    // Replaying an already-successful DELETE is safe and does not reveal data.
    return noStoreJson({ ok: true, alreadyDeleted: true });
  }

  let body: { confirmName?: unknown };
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    body = await request.json();
  } catch {
    return noStoreJson(
      { error: "確認用のワークスペース名を読み取れませんでした" },
      { status: 400 },
    );
  }
  // 「body.confirmName !== ownedWorkspace.name」の場合は、ここで結果を返して後続の処理に進まない。
  if (body.confirmName !== ownedWorkspace.name) {
    return noStoreJson(
      { error: "ワークスペース名が一致しません。表示どおりに入力してください" },
      { status: 400 },
    );
  }

  try {
    await deleteWorkspaceGraph(ownedWorkspace);
    return noStoreJson({ ok: true });
  } catch {
    return noStoreJson(
      {
        error:
          "ワークスペースを削除できませんでした。データは保持されています。時間をおいて再度お試しください",
      },
      { status: 500 },
    );
  }
}
