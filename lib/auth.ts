// APIを呼ぶ利用者を確認し、ワークスペースで必要な権限を持つか調べる。

import { getChatGPTUser } from "@/app/chatgpt-auth";
import { principalForUser } from "@/lib/account-principal";
import { getMembership, type Role } from "@/lib/db";

// requireApiUserの中で行うこと。
// ・ログイン済みの利用者を調べる。
// ・呼び出し元へ返すJSON応答を作る。
// ・利用者を権限判定に使うアカウント情報へ変換する。
export async function requireApiUser() {
  // ログイン済みの利用者を調べる。得られた値をuserに入れる。
  const user = await getChatGPTUser();
  // 「!user」の場合は、ここで結果を返して後続の処理に進まない。
  if (!user)
    return {
      ok: false,
      response: Response.json(
        { error: "ログインが必要です" },
        { status: 401 },
      ),
    } as const;
  // 利用者を権限判定に使うアカウント情報へ変換する。得られた値をprincipalに入れる。
  const principal = await principalForUser(user);
  return { ok: true, user: principal } as const;
}

// authorizeWorkspaceの中で行うこと。
// ・APIを呼ぶ利用者のログインを確認する。
// ・呼び出し元へ返すJSON応答を作る。
export async function authorizeWorkspace(slug: string, allowed?: Role[]) {
  // APIを呼ぶ利用者のログインを確認する。得られた値をauthに入れる。
  const auth = await requireApiUser();
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth;
  const membership = await getMembership(slug, auth.user.accountKey);
  // 「!membership」の場合は、ここで結果を返して後続の処理に進まない。
  if (!membership)
    return {
      ok: false,
      response: Response.json(
        { error: "ワークスペースが見つかりません" },
        { status: 404, headers: { "cache-control": "no-store" } },
      ),
    } as const;
  // 「allowed && !allowed.includes(membership.role)」の場合は、ここで結果を返して後続の処理に進まない。
  if (allowed && !allowed.includes(membership.role)) {
    return {
      ok: false,
      response: Response.json(
        { error: "この操作を行う権限がありません" },
        { status: 403 },
      ),
    } as const;
  }
  return { ok: true, user: auth.user, membership } as const;
}
