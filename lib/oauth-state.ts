// 外部サービスの認証から戻った要求が、開始時の利用者や対象に対応するか確認するファイルです。

// OAuthStateRecordで扱う項目を定義する。主な項目はworkspace_id・user_email・scene_id・expires_at。scene_idは省略できる。
export type OAuthStateRecord = {
  workspace_id: string;
  user_email: string;
  scene_id?: string | null;
  expires_at: string;
};

// OAuthWorkspaceで扱う項目を定義する。主な項目はslug。
export type OAuthWorkspace = {
  slug: string;
};

// OAuthStateResultで受け付ける値を「ok」「state-invalid」「state-expired」「owner-mismatch」に限定する。
export type OAuthStateResult =
  | "ok"
  | "state-invalid"
  | "state-expired"
  | "owner-mismatch";

// validateOAuthStateContextはrecord・workspace・currentAccountKeyを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function validateOAuthStateContext(
  record: OAuthStateRecord | null,
  workspace: OAuthWorkspace | null,
  currentAccountKey: string | null,
  membershipRole: string | null,
  now = Date.now(),
): OAuthStateResult {
  // 「!record || !workspace」の場合は、ここで結果を返して後続の処理に進まない。
  if (!record || !workspace) return "state-invalid";
  if (!Number.isFinite(Date.parse(record.expires_at)) || Date.parse(record.expires_at) <= now)
    return "state-expired";
  if (
    !currentAccountKey ||
    record.user_email !== currentAccountKey ||
    membershipRole !== "owner"
  )
    return "owner-mismatch";
  return "ok";
}
