// 認証APIへの入力を検査し、受付できるリクエストだけを認証ライブラリへ渡す。
// 画面からPOSTできる手続き。ここで認めたパスだけを受け付ける。
const POST_PATHS = new Set(["sign-up/email", "sign-in/email", "sign-out", "send-verification-email", "request-password-reset", "reset-password"]);
// 認証関連の応答が保存されたり、リンク元のURLが送られたりしないようにする。
const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "cache-control": "private, no-store", "referrer-policy": "no-referrer" } });

/* 処理順:
 * URLと送信元を確認する → 本文の大きさを確認する → 認証結果を返す。
 */
export async function handleEmailAuth(request: Request, options: { origin: string; ready: () => boolean; handler: (request: Request) => Promise<Response> }) {
  const url = new URL(request.url), endpoint = url.pathname.replace(/^\/api\/email-auth\//, "");
  // POSTは一覧を調べる。GETでは確認リンクやセッション確認などを受け付ける。
  const allowed = request.method === "POST" ? POST_PATHS.has(endpoint)
    : endpoint === "get-session" || endpoint === "verify-email" || /^reset-password\/[^/]+$/.test(endpoint);
  if (!allowed) return json({ error: "見つかりません" }, 404);
  // 未設定でも、既にあるセッションの確認とログアウトは処理に進める。
  if (!options.ready() && endpoint !== "get-session" && endpoint !== "sign-out")
    return json({ error: "メールログインは準備中です。現在はChatGPTでログインしてください。", code: "EMAIL_AUTH_NOT_READY" }, 503);
  let forwarded = request;
  if (request.method === "POST") {
    // 同じサイトの画面から来たJSON送信か、専用ヘッダーと合わせて確かめる。
    if (request.headers.get("origin") !== options.origin || request.headers.get("x-plotline-csrf") !== "email-auth"
      || !request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
      return json({ error: "同じサイトの画面から操作してください。" }, 403);
    // 本文を小分けに読み、合計が16 KiBを超えた時点で読み取りを打ち切る。
    const reader = request.body?.getReader(), chunks: Uint8Array[] = []; let length = 0;
    if (reader) {
      for (;;) {
        const part = await reader.read(); if (part.done) break;
        length += part.value.byteLength;
        if (length > 16_384) { await reader.cancel(); return json({ error: "入力が大きすぎます。" }, 413); }
        chunks.push(part.value);
      }
    }
    // 読み取った断片をつなぎ直し、認証ライブラリへ渡すRequestを作る。
    const body = new Uint8Array(length); let offset = 0;
    for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.length; }
    forwarded = new Request(request.url, { method: request.method, headers: request.headers, body });
  }
  try {
    const response = await options.handler(forwarded);
    // 認証が発行したCookieを含む応答ヘッダーを引き継ぎ、保存禁止の設定を加える。
    const headers = new Headers(response.headers);
    headers.set("cache-control", "private, no-store"); headers.set("referrer-policy", "no-referrer");
    return new Response(response.body, { status: response.status, headers });
  } catch {
    return json({ error: "手続きを完了できませんでした。時間をおいてもう一度お試しください。" }, 503);
  }
}
