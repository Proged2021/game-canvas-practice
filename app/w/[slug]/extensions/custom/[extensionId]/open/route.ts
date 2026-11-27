// 登録した自作拡張を開く前に、参加権限と利用状態・URLを確認するファイルです。

import { authorizeWorkspace } from "@/lib/auth";
import { db } from "@/lib/db";
import { privateHeaders } from "@/lib/lllm-policy";
import { CUSTOM_EXTENSION_ID, getWorkspaceCustomExtension, validateCustomExtensionUrl } from "@/lib/workspace-custom-extensions";

const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
// deniedはslug・status・messageを受け取り、returnに書いた結果を呼び出し元へ渡す。
function denied(slug: string, status: number, message: string) {
  return new Response(`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>拡張機能を開けません</title><main><h1>拡張機能を開けません</h1><p>${escape(message)}</p><p><a href="/w/${encodeURIComponent(slug)}/extensions">拡張機能の一覧へ戻る</a></p></main></html>`, {
    status, headers: { ...privateHeaders, "content-type": "text/html; charset=utf-8",
      "content-security-policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'" },
  });
}

// ワークスペースへの参加と必要な権限を確認する。
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; extensionId: string }> }) {
  const { slug, extensionId } = await params;
  // ワークスペースへの参加と必要な権限を確認する。得られた値をauthに入れる。
  const auth = await authorizeWorkspace(slug);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return denied(slug, auth.response.status,
    auth.response.status === 401 ? "ChatGPTでログインしてから、ワークスペースへの参加を確認してください。" : "このワークスペースのメンバーだけが利用できます。");
  // 「!CUSTOM_EXTENSION_ID.test(extensionId)」の場合は、ここで結果を返して後続の処理に進まない。
  if (!CUSTOM_EXTENSION_ID.test(extensionId)) return denied(slug, 404, "このワークスペースの拡張機能が見つからないか、利用が停止されています。");
  const row = await getWorkspaceCustomExtension(db(), {
    workspaceId: auth.membership.workspace_id, accountKey: auth.user.accountKey, slug: auth.membership.slug, workspaceName: auth.membership.name,
  }, extensionId, true);
  // 「!row」の場合は、ここで結果を返して後続の処理に進まない。
  if (!row) return denied(slug, 404, "このワークスペースの拡張機能が見つからないか、利用が停止されています。");
  const checked = validateCustomExtensionUrl(row.url);
  // 「"error" in checked」の場合は、ここで結果を返して後続の処理に進まない。
  if ("error" in checked) return denied(slug, 404, "登録先のURLを開けません。オーナーに設定の確認を依頼してください。");
  // The browser navigates itself: no server fetch, credentials, or workspace
  // information is forwarded to the destination application.
  return new Response(null, { status: 302, headers: { ...privateHeaders, location: checked.url } });
}
