// 動作しているアプリの版情報を返すファイルです。

import { PLOTLINE_RUNTIME_VERSION } from "@/lib/runtime-version";

// 呼び出し元へ返すJSON応答を作る。
export async function GET() {
  return Response.json(
    { runtimeVersion: PLOTLINE_RUNTIME_VERSION },
    { headers: { "cache-control": "no-store" } },
  );
}
