// 現在の利用者の、ワークスペース内の表示名を変更するファイルです。

import { authorizeWorkspace } from "@/lib/auth";
import { db } from "@/lib/db";
import { validateWorkspaceDisplayName } from "@/lib/display-name";
import { validateSameOriginJson } from "@/lib/request-security";

// PATCHの中で行うこと。
// ・ワークスペースへの参加と必要な権限を確認する。
// ・呼び出し元へ返すJSON応答を作る。
// ・準備したデータベース操作を実行する。
export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  // ワークスペースへの参加と必要な権限を確認する。得られた値をauthに入れる。
  const auth = await authorizeWorkspace((await params).slug);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  if (!validateSameOriginJson(request, "workspace-display-name"))
    return Response.json({ error: "安全性を確認できないため、表示名を保存できませんでした" }, { status: 403 });
  const body = await request.json().catch(() => ({})) as { displayName?: unknown };
  const validation = validateWorkspaceDisplayName(body.displayName);
  // 「"error" in validation」の場合は、ここで結果を返して後続の処理に進まない。
  if ("error" in validation) return Response.json({ error: validation.error }, { status: 400 });
  // 準備したデータベース操作を実行する。得られた値をresultに入れる。
  const result = await db().prepare(`UPDATE account_memberships
    SET display_name=?1,display_name_updated_at=CURRENT_TIMESTAMP
    WHERE workspace_id=?2 AND account_key=?3`)
    .bind(validation.value, auth.membership.workspace_id, auth.user.accountKey).run();
  // 「!result.meta.changes」の場合は、ここで結果を返して後続の処理に進まない。
  if (!result.meta.changes) return Response.json({ error: "メンバー情報が見つかりません" }, { status: 404 });
  const updatedScenes = await db().prepare(`SELECT id FROM scenes
    WHERE workspace_id=?1 AND updated_by=?2 AND deleted_at IS NULL`)
    .bind(auth.membership.workspace_id, `account:${auth.user.accountKey}`).all<{ id: string }>();
  return Response.json({ displayName: validation.value, updatedSceneIds: updatedScenes.results.map((scene) => scene.id) },
    { headers: { "cache-control": "no-store" } });
}
