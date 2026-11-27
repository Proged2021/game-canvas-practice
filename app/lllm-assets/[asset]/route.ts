// AI STUDIOのスクリプトやスタイルを、専用の応答設定で配信するファイルです。

import { LLLM_ASSETS } from "@/lib/lllm-assets";
import { privateHeaders } from "@/lib/lllm-policy";
export const dynamic = "force-dynamic";
// GETは_request・{ params }を受け取り、returnに書いた結果を呼び出し元へ渡す。
export async function GET(_request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params;
  // 「!Object.hasOwn(LLLM_ASSETS, asset)」の場合は、ここで結果を返して後続の処理に進まない。
  if (!Object.hasOwn(LLLM_ASSETS, asset)) return new Response("Not found", { status: 404, headers: privateHeaders });
  return new Response(LLLM_ASSETS[asset], { headers: {
    ...privateHeaders,
    "content-type": asset.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8",
  } });
}
