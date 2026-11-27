// 場面のConfluence本文・画像位置を返し、場面とConfluenceの関連解除を扱うファイルです。

import { authorizeWorkspace } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadStoredSceneImageSlots } from "@/lib/confluence-stored-image-slots";
import { rewriteLocalHtmlImageSources, rewriteLocalMarkdownImageSources } from "@/lib/local-image-links";

// sceneInWorkspaceの中で行うこと。
// ・SQLの指定位置へ値を渡す。
// ・実行するSQLを準備する。
async function sceneInWorkspace(sceneId: string, workspaceId: string) {
  return db()
    .prepare("SELECT id FROM scenes WHERE id=?1 AND workspace_id=?2 AND deleted_at IS NULL")
    .bind(sceneId, workspaceId)
    .first<{ id: string }>();
}

// GETの中で行うこと。
// ・ワークスペースへの参加と必要な権限を確認する。
// ・呼び出し元へ返すJSON応答を作る。
// ・SQLの指定位置へ値を渡す。
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; sceneId: string }> },
) {
  const { slug, sceneId } = await params;
  // ワークスペースへの参加と必要な権限を確認する。得られた値をauthに入れる。
  const auth = await authorizeWorkspace(slug);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  if (!(await sceneInWorkspace(sceneId, auth.membership.workspace_id)))
    return Response.json({ error: "場面が見つかりません" }, { status: 404 });
  const source = await db()
    .prepare(`SELECT src.scene_id,src.page_id,src.page_url,src.page_title,src.page_version,src.synced_html,
      src.last_synced_at,src.last_checked_at,src.last_error,src.manual_generation,
      local.html AS local_html,local.markdown AS local_markdown,COALESCE(local.revision,0) AS local_revision,
      local.updated_at AS local_updated_at,scene.markdown AS scene_markdown
      FROM scene_confluence_sources src
      JOIN scenes scene ON scene.id=src.scene_id AND scene.workspace_id=src.workspace_id AND scene.deleted_at IS NULL
      LEFT JOIN scene_confluence_local_edits local
        ON local.scene_id=src.scene_id AND local.workspace_id=src.workspace_id AND local.page_id=src.page_id
      WHERE src.scene_id=?1 AND src.workspace_id=?2`)
    .bind(sceneId, auth.membership.workspace_id)
    .first();
  // 「!source」の場合は、ここで結果を返して後続の処理に進まない。
  if (!source) return Response.json({ source: null, slots: [] }, { headers: { "cache-control": "no-store" } });
  const typed = source as { page_id: string; synced_html: string; local_html: string | null; local_markdown: string | null; local_revision: number; scene_markdown: string };
  const slots = await loadStoredSceneImageSlots({
    database: db(), workspaceId: auth.membership.workspace_id, sceneId,
    pageId: typed.page_id,
    syncedHtml: typed.synced_html,
    localMarkdown: typed.local_markdown,
    sceneMarkdown: typed.scene_markdown,
  });
  const localMarkdown = typed.local_markdown == null
    ? null
    : rewriteLocalMarkdownImageSources(typed.local_markdown, slots);
  const localHtml = typed.local_html
    ? rewriteLocalHtmlImageSources(typed.local_html, slots)
    : typed.local_html;
  return Response.json({
    source: {
      ...source,
      local_html: localHtml,
      local_markdown: localMarkdown,
      display_html: localHtml || typed.synced_html,
      has_local_edit: typed.local_html != null || typed.local_markdown != null,
    },
    slots,
  }, { headers: { "cache-control": "no-store" } });
}

// DELETEの中で行うこと。
// ・ワークスペースへの参加と必要な権限を確認する。
// ・呼び出し元へ返すJSON応答を作る。
// ・複数のデータベース操作をまとめて実行する。
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ slug: string; sceneId: string }> },
) {
  const { slug, sceneId } = await params;
  // ワークスペースへの参加と必要な権限を確認する。得られた値をauthに入れる。
  const auth = await authorizeWorkspace(slug, ["owner", "editor"]);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  if (!(await sceneInWorkspace(sceneId, auth.membership.workspace_id)))
    return Response.json({ error: "場面が見つかりません" }, { status: 404 });
  const database = db();
  await database.batch([
    database
      .prepare("DELETE FROM scene_confluence_local_edits WHERE scene_id=?1 AND workspace_id=?2")
      .bind(sceneId, auth.membership.workspace_id),
    database
      .prepare("DELETE FROM scene_confluence_manual_assets WHERE scene_id=?1 AND workspace_id=?2")
      .bind(sceneId, auth.membership.workspace_id),
    database
      .prepare("DELETE FROM scene_confluence_assets WHERE scene_id=?1 AND workspace_id=?2")
      .bind(sceneId, auth.membership.workspace_id),
    database
      .prepare("DELETE FROM scene_confluence_attachments WHERE scene_id=?1 AND workspace_id=?2")
      .bind(sceneId, auth.membership.workspace_id),
    database
      .prepare("DELETE FROM scene_confluence_sources WHERE scene_id=?1 AND workspace_id=?2")
      .bind(sceneId, auth.membership.workspace_id),
    database
      .prepare("UPDATE scenes SET confluence_page_url=NULL WHERE id=?1 AND workspace_id=?2")
      .bind(sceneId, auth.membership.workspace_id),
  ]);
  return Response.json({ ok: true });
}
