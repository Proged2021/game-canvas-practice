// 参加中のワークスペース一覧を返し、新しいワークスペースを作成するファイルです。

import { db, listWorkspaces } from "@/lib/db";
import { requireApiUser } from "@/lib/auth";
import { validateWorkspaceCreation } from "@/lib/creation-validation";

// GETの中で行うこと。
// ・APIを呼ぶ利用者のログインを確認する。
// ・呼び出し元へ返すJSON応答を作る。
export async function GET() {
  // APIを呼ぶ利用者のログインを確認する。得られた値をauthに入れる。
  const auth = await requireApiUser();
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  return Response.json({ workspaces: await listWorkspaces(auth.user.accountKey) });
}

// POSTの中で行うこと。
// ・APIを呼ぶ利用者のログインを確認する。
// ・呼び出し元へ返すJSON応答を作る。
// ・複数のデータベース操作をまとめて実行する。
export async function POST(request: Request) {
  // APIを呼ぶ利用者のログインを確認する。得られた値をauthに入れる。
  const auth = await requireApiUser();
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return auth.response;
  let body: { name?: string; slug?: string };
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "入力内容を読み取れませんでした" },
      { status: 400 },
    );
  }
  const validation = validateWorkspaceCreation(body);
  // 「"error" in validation」の場合は、ここで結果を返して後続の処理に進まない。
  if ("error" in validation)
    return Response.json({ error: validation.error }, { status: 400 });
  const { name, slug } = validation.value;
  const id = crypto.randomUUID();
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    await db().batch([
      db()
        .prepare(
          "INSERT INTO workspaces (id, slug, name, owner_email) VALUES (?1, ?2, ?3, ?4)",
        )
        .bind(id, slug, name, `account:${auth.user.accountKey}`),
      db()
        .prepare(
          "INSERT INTO account_memberships (workspace_id, account_key, role) VALUES (?1, ?2, 'owner')",
        )
        .bind(id, auth.user.accountKey),
    ]);
    return Response.json(
      { workspace: { id, slug, name, role: "owner" } },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("UNIQUE") || message.includes("unique")) {
      return Response.json(
        {
          error: "このスラッグは既に使用されています。別の値を入力してください",
        },
        { status: 409 },
      );
    }
    return Response.json(
      {
        error:
          "ワークスペースを保存できませんでした。時間をおいて再度お試しください",
      },
      { status: 500 },
    );
  }
}
