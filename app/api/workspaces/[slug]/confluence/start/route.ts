// Confluenceへの認証を開始し、戻ってきた要求を照合する情報を保存するファイルです。

import { authorizeWorkspace } from "@/lib/auth";
import { db } from "@/lib/db";
import { oauthConfig, publicConfluenceStatus } from "@/lib/confluence";
import { buildAtlassianAuthorizeUrl } from "@/lib/confluence-safe";

function secureState() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

// GETの中で行うこと。
// ・ワークスペースへの参加と必要な権限を確認する。
// ・呼び出し元へ返すJSON応答を作る。
// ・SQLの指定位置へ値を渡す。
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // ワークスペースへの参加と必要な権限を確認する。得られた値をauthに入れる。
  const auth = await authorizeWorkspace(slug, ["owner"]);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  const publicStatus = publicConfluenceStatus(false);
  // 「!publicStatus.configured」の場合は、ここで結果を返して後続の処理に進まない。
  if (!publicStatus.configured)
    return Response.json({ error: "Confluence連携は未設定です", ...publicStatus }, { status: 503 });
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const { clientId, redirectUri } = oauthConfig();
    const state = secureState();
    const requestedSceneId = new URL(request.url).searchParams.get("sceneId") ?? "";
    const scene = /^[A-Za-z0-9_-]{1,128}$/.test(requestedSceneId)
      ? await db().prepare("SELECT id FROM scenes WHERE id=?1 AND workspace_id=?2 AND deleted_at IS NULL")
          .bind(requestedSceneId, auth.membership.workspace_id).first<{ id: string }>()
      : null;
    const expires = new Date(Date.now() + 10 * 60_000).toISOString();
    await db().prepare("DELETE FROM oauth_states WHERE expires_at < CURRENT_TIMESTAMP").run();
    await db().prepare("INSERT INTO oauth_states (state, workspace_id, user_email, scene_id, expires_at) VALUES (?1, ?2, ?3, ?4, ?5)")
      .bind(state, auth.membership.workspace_id, auth.user.accountKey, scene?.id ?? null, expires).run();
    const url = buildAtlassianAuthorizeUrl(clientId, redirectUri, state);
    return Response.redirect(url.toString(), 302);
  } catch {
    return Response.json({ error: "Confluence接続の準備中に問題が発生しました", ...publicStatus }, { status: 500 });
  }
}
