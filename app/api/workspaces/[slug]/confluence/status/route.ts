// Confluenceの接続状態を、画面に返してよい情報だけにして応答するファイルです。

import { authorizeWorkspace } from "@/lib/auth";
import { getConfluenceConnectionState, publicConfluenceStatus } from "@/lib/confluence";

// GETの中で行うこと。
// ・ワークスペースへの参加と必要な権限を確認する。
// ・呼び出し元へ返すJSON応答を作る。
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  // ワークスペースへの参加と必要な権限を確認する。得られた値をauthに入れる。
  const auth = await authorizeWorkspace((await params).slug);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  const connection = await getConfluenceConnectionState(auth.membership.workspace_id);
  return Response.json(publicConfluenceStatus(connection.connected, connection.reauthRequired));
}
