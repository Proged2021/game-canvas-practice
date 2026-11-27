// D1に保存するノートのサンプルAPIを用意するファイルです。

import { desc } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { notes } from "../../../db/schema";

// toRouteErrorMessageはerrorを受け取り、returnに書いた結果を呼び出し元へ渡す。
function toRouteErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const detail =
    error instanceof Error && error.cause instanceof Error ? error.cause.message : "";
  const combined = `${message}\n${detail}`;

  if (combined.includes("no such table") || combined.includes('from "notes"')) {
    return "The notes table is unavailable. Generate the migration locally with `npm run db:generate`, then deploy so the platform can apply the generated SQL to the real D1 database.";
  }

  return message;
}

// 呼び出し元へ返すJSON応答を作る。
export async function GET() {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(notes)
      .orderBy(desc(notes.createdAt), desc(notes.id))
      .limit(20);

    return Response.json({ notes: rows });
  } catch (error) {
    return Response.json(
      { error: toRouteErrorMessage(error) },
      { status: 500 }
    );
  }
}

// POSTの中で行うこと。
// ・文字列の前後にある空白を取り除く。
// ・呼び出し元へ返すJSON応答を作る。
export async function POST(request: Request) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const payload = (await request.json()) as {
      title?: string;
      content?: string;
    };
    const title = payload.title?.trim() ?? "";
    const content = payload.content?.trim() ?? "";

    // 「!title」の場合は、ここで結果を返して後続の処理に進まない。
    if (!title) {
      return Response.json({ error: "title is required" }, { status: 400 });
    }

    const db = getDb();
    const [note] = await db.insert(notes).values({ title, content }).returning();
    return Response.json({ note }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: toRouteErrorMessage(error) },
      { status: 500 }
    );
  }
}
