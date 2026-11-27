// 送信済みの画像断片を結合・検証し、場面の保存画像として確定するファイルです。

import { authorizeWorkspace } from "@/lib/auth";
import {
  completeManualImageUpload,
  getManualUploadSession,
  uploadErrorResponse,
  validManualImageRequest,
  validSceneId,
} from "@/lib/manual-image-upload";
import { PLOTLINE_RUNTIME_VERSION } from "@/lib/runtime-version";

// POSTの中で行うこと。
// ・ワークスペースへの参加と必要な権限を確認する。
// ・呼び出し元へ返すJSON応答を作る。
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string; sceneId: string; uploadId: string }> },
) {
  const { slug, sceneId, uploadId } = await params;
  // ワークスペースへの参加と必要な権限を確認する。得られた値をauthに入れる。
  const auth = await authorizeWorkspace(slug, ["owner", "editor"]);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  // 「!validManualImageRequest(request, "json")」の場合は、ここで結果を返して後続の処理に進まない。
  if (!validManualImageRequest(request, "json"))
    return Response.json({ error: "安全確認に失敗しました。画面を再読み込みしてください。", code: "IMG-AUTH" }, { status: 403, headers: { "cache-control": "no-store" } });
  // 「!validSceneId(sceneId)」の場合は、ここで結果を返して後続の処理に進まない。
  if (!validSceneId(sceneId))
    return Response.json({ error: "場面が見つかりません。", code: "IMG-SLOT" }, { status: 404, headers: { "cache-control": "no-store" } });
  const session = await getManualUploadSession(uploadId, auth.membership.workspace_id, sceneId, auth.user.accountKey);
  // 「!session」の場合は、ここで結果を返して後続の処理に進まない。
  if (!session)
    return Response.json({ error: "画像保存セッションが見つかりません。もう一度画像を選んでください。", code: "IMG-STORAGE" }, { status: 404, headers: { "cache-control": "no-store" } });
  try {
    await request.json();
    const result = await completeManualImageUpload(session);
    return Response.json({ ...result, runtimeVersion: PLOTLINE_RUNTIME_VERSION }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    return uploadErrorResponse(error);
  }
}
