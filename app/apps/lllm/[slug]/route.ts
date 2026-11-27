// 起動許可を確認し、AI STUDIOのHTML画面を返すファイルです。

import { lllmAccess } from "@/lib/lllm-relay";
import { lllmPage } from "@/lib/lllm-page";
import { privateHeaders } from "@/lib/lllm-policy";
import { browserNotFound, consumeLllmLaunch } from "@/lib/lllm-browser-authorization";
export const dynamic = "force-dynamic";
// GETはrequest・{ params }を受け取り、returnに書いた結果を呼び出し元へ渡す。
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const launches = new URL(request.url).searchParams.getAll("launch");
  if (launches.length !== 1 || !/^[a-f0-9]{64}$/.test(launches[0])) return browserNotFound();
  const auth = await lllmAccess(slug);
  // 「!auth.ok」の場合は、ここで結果を返して後続の処理に進まない。
  if (!auth.ok) return browserNotFound();
  let sessionToken: string | null;
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try { sessionToken = await consumeLllmLaunch(launches[0], auth.membership.workspace_id, auth.user.accountKey); }
  catch { return browserNotFound(); }
  // 「!sessionToken」の場合は、ここで結果を返して後続の処理に進まない。
  if (!sessionToken) return browserNotFound();
  return new Response(lllmPage(slug, auth.membership.name, sessionToken), {
    headers: { ...privateHeaders, "content-type": "text/html; charset=utf-8",
      "content-security-policy": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
      "permissions-policy": "camera=(), microphone=(), geolocation=()",
      "clear-site-data": '"cache"',
      "x-robots-tag": "noindex, nofollow, noarchive",
    },
  });
}
