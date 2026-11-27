// Confluence添付画像の取得先を検証し、画像の実データを読み込むファイルです。

import { MAX_CONFLUENCE_IMAGE_BYTES, SAFE_IMAGE_MEDIA_TYPES } from "./confluence-safe.ts";

const MAX_REDIRECTS = 3;
function discardBody(response: Response) {
  void response.body?.cancel().catch(() => {});
}

async function readImageBytes(response: Response): Promise<ArrayBuffer | null> {
  // 「!response.body」の場合は、ここで結果を返して後続の処理に進まない。
  if (!response.body) return new ArrayBuffer(0);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  // 処理の成否にかかわらず、最後にfinallyの処理が動く。
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > MAX_CONFLUENCE_IMAGE_BYTES - length) {
        void reader.cancel().catch(() => {});
        return null;
      }
      length += value.byteLength;
      chunks.push(value);
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    // chunksの要素を1つずつ取り出して処理する。
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return bytes.buffer;
  } finally {
    reader.releaseLock();
  }
}

// ResolverHttpTraceで扱う項目を定義する。主な項目はstatus・hostCategory・sentAuthorization・signedQuery。
export type ResolverHttpTrace = {
  status: number;
  hostCategory: string;
  sentAuthorization: boolean;
  signedQuery: boolean;
};

function validHttpsUrl(value: string) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const ipLiteral = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(":");
    return url.protocol === "https:" && !url.username && !url.password && !url.port
      && !ipLiteral && !url.pathname.includes("..") ? url : null;
  } catch { return null; }
}

// atlassianHostCategoryはvalueを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function atlassianHostCategory(value: string) {
  const url = validHttpsUrl(value);
  // 「!url」の場合は、ここで結果を返して後続の処理に進まない。
  if (!url) return "invalid";
  const host = url.hostname.toLowerCase();
  // 「host === "api.atlassian.com"」の場合は、ここで結果を返して後続の処理に進まない。
  if (host === "api.atlassian.com") return "oauth_gateway";
  if (host === "api.media.atlassian.com" || host === "media.atlassian.com" || host.endsWith(".media.atlassian.com")
    || host === "media-cdn.atlassian.com" || host.endsWith(".media-cdn.atlassian.com"))
    return "atlassian_media";
  // 「host.endsWith(".atl-paas.net")」の場合は、ここで結果を返して後続の処理に進まない。
  if (host.endsWith(".atl-paas.net")) return "atl_paas_media";
  return "untrusted";
}

// isAllowedAtlassianDownloadUrlはvalueを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function isAllowedAtlassianDownloadUrl(value: string) {
  return ["oauth_gateway", "atlassian_media", "atl_paas_media"].includes(atlassianHostCategory(value));
}

// gatewayPrefixはcloudIdを受け取り、returnに書いた結果を呼び出し元へ渡す。
function gatewayPrefix(cloudId: string) {
  return `/ex/confluence/${encodeURIComponent(cloudId)}`;
}

// hasSignedDeliveryQueryの中で行うこと。
// ・各要素を変換して新しい配列を作る。
// ・条件に合う要素があるか調べる。
function hasSignedDeliveryQuery(url: URL) {
  // 「!url.search」の場合は、ここで結果を返して後続の処理に進まない。
  if (!url.search) return false;
  // 各要素を変換して新しい配列を作る。得られた値をkeysに入れる。
  const keys = [...url.searchParams.keys()].map((key) => key.toLowerCase());
  return keys.some((key) => /^(x-amz-|x-goog-|signature$|sig$|token$|jwt$|expires$|policy$|key-pair-id$)/.test(key))
    || keys.some((key) => key.includes("signature") || key.includes("credential"));
}

export function validateConfluenceImageSource(value: string, cloudUrl: string, cloudId: string, pageId: string) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const url = new URL(value, cloudUrl);
    const tenantHost = new URL(cloudUrl).hostname.toLowerCase();
    const download = new RegExp(`^/wiki/download/attachments/${pageId}(?:/|$)`, "i");
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (url.hostname.toLowerCase() === tenantHost && download.test(url.pathname))
      return `https://api.atlassian.com${gatewayPrefix(cloudId)}${url.pathname}${url.search}`;
    if (url.hostname === "api.atlassian.com"
      && url.pathname.startsWith(`${gatewayPrefix(cloudId)}/`)
      && download.test(url.pathname.slice(gatewayPrefix(cloudId).length))) return url.toString();
    // 本文中のmedia/CDN URLは信頼しない。Atlassian APIのLocationとしてのみ許可する。
    return null;
  } catch { return null; }
}

// trustedGatewayStartはvalue・contextを受け取り、returnに書いた結果を呼び出し元へ渡す。
function trustedGatewayStart(value: string, context?: { cloudId: string; pageId: string; attachmentId?: string }) {
  const url = validHttpsUrl(value);
  // 「!url || url.hostname !== "api.atlassian.com"」の場合は、ここで結果を返して後続の処理に進まない。
  if (!url || url.hostname !== "api.atlassian.com") return false;
  // 「!context」の場合は、ここで結果を返して後続の処理に進まない。
  if (!context) return url.pathname.startsWith("/ex/confluence/");
  const base = gatewayPrefix(context.cloudId);
  if (!url.pathname.startsWith(`${base}/wiki/`)) return false;
  const confluencePath = url.pathname.slice(base.length);
  if (new RegExp(`^/wiki/download/attachments/${context.pageId}(?:/|$)`, "i").test(confluencePath)) return true;
  // 「!context.attachmentId」の場合は、ここで結果を返して後続の処理に進まない。
  if (!context.attachmentId) return false;
  const attachment = encodeURIComponent(context.attachmentId);
  return confluencePath === `/wiki/rest/api/content/${encodeURIComponent(context.pageId)}/child/attachment/${attachment}/download`
    || confluencePath === `/wiki/api/v2/attachments/${attachment}/thumbnail/download`;
}

// すべての要素が条件に合うか調べる。
function detectedImageMime(bytes: Uint8Array) {
  if (bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 6) {
    const signature = String.fromCharCode(...bytes.slice(0, 6));
    if (signature === "GIF87a" || signature === "GIF89a") return "image/gif";
  }
  if (bytes.length >= 12
    && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
    && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

// AttachmentBinaryResultは、引数などに使う値の形を表す。右辺でどの型を組み合わせているか確認する。
export type AttachmentBinaryResult =
  | { ok: true; bytes: ArrayBuffer; mediaType: string; trace: ResolverHttpTrace[] }
  | { ok: false; code: string; status: number; trace: ResolverHttpTrace[] };

// 文字列の前後にある空白を取り除く。
export async function fetchAtlassianAttachmentBinary(
  startUrl: string,
  token: string,
  expectedMediaType: string,
  fetcher: typeof fetch = fetch,
  context?: { cloudId: string; pageId: string; attachmentId?: string },
): Promise<AttachmentBinaryResult> {
  const trace: ResolverHttpTrace[] = [];
  let current = startUrl;
  const visited = new Set<string>();
  // 「!trustedGatewayStart(current, context)」の場合は、ここで結果を返して後続の処理に進まない。
  if (!trustedGatewayStart(current, context))
    return { ok: false, code: "UNSAFE_DOWNLOAD_URL", status: 502, trace };
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    if (visited.has(current))
      return { ok: false, code: "DOWNLOAD_REDIRECT_LOOP", status: 502, trace };
    visited.add(current);
    const parsed = validHttpsUrl(current);
    if (!parsed)
      return { ok: false, code: "DOWNLOAD_REDIRECT_UNSAFE", status: 502, trace };
    const category = atlassianHostCategory(current);
    const signedQuery = hasSignedDeliveryQuery(parsed);
    const gatewayApi = category === "oauth_gateway" && trustedGatewayStart(current, context) && !signedQuery;
    // A signed delivery URL is trusted only after it was obtained from a
    // validated Atlassian API redirect. It may live on api.atlassian.com but
    // outside the Confluence gateway path; it must still be fetched without
    // Authorization or Cookie.
    const anonymousDelivery = ["atlassian_media", "atl_paas_media"].includes(category)
      || (hop > 0 && category === "oauth_gateway" && signedQuery);
    if (hop === 0 ? !gatewayApi : !(gatewayApi || anonymousDelivery))
      return { ok: false, code: "DOWNLOAD_REDIRECT_UNSAFE", status: 502, trace };
    const headers: Record<string, string> = { accept: "image/*,application/octet-stream;q=0.9" };
    // Bearerは公式API呼び出しだけに付与する。署名付き配信URL/CDNにはCookieも含めて転送しない。
    if (gatewayApi) headers.authorization = `Bearer ${token}`;
    const response = await fetcher(current, {
      method: "GET",
      redirect: "manual",
      credentials: "omit",
      cache: "no-store",
      headers,
    });
    trace.push({ status: response.status, hostCategory: category, sentAuthorization: gatewayApi, signedQuery });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      discardBody(response);
      const location = response.headers.get("location");
      if (!location)
        return { ok: false, code: "DOWNLOAD_REDIRECT_MISSING", status: 502, trace };
      if (hop === MAX_REDIRECTS)
        return { ok: false, code: "DOWNLOAD_REDIRECT_LIMIT", status: 502, trace };
      let next: string;
      try { next = new URL(location, current).toString(); }
      catch { return { ok: false, code: "DOWNLOAD_REDIRECT_UNSAFE", status: 502, trace }; }
      const nextUrl = validHttpsUrl(next);
      const nextCategory = atlassianHostCategory(next);
      const nextGatewayApi = nextCategory === "oauth_gateway" && trustedGatewayStart(next, context);
      const nextSignedDelivery = nextUrl !== null && nextCategory === "oauth_gateway" && hasSignedDeliveryQuery(nextUrl);
      if (!nextUrl || !(["atlassian_media", "atl_paas_media"].includes(nextCategory) || nextGatewayApi || nextSignedDelivery))
        return { ok: false, code: "DOWNLOAD_REDIRECT_UNSAFE", status: 502, trace };
      current = next;
      continue;
    }
    if (!response.ok) {
      discardBody(response);
      return {
      ok: false,
      code: response.status === 401
        ? (gatewayApi ? "API_TOKEN_INVALID" : "CDN_UNAUTHORIZED")
        : response.status === 403
          ? (gatewayApi ? "API_PERMISSION" : "CDN_FORBIDDEN")
          : "ATTACHMENT_DOWNLOAD_FAILED",
      status: response.status,
      trace,
      };
    }
    const declaredLength = Number(response.headers.get("content-length") ?? 0);
    if (declaredLength > MAX_CONFLUENCE_IMAGE_BYTES) {
      discardBody(response);
      return { ok: false, code: "ATTACHMENT_TOO_LARGE", status: 413, trace };
    }
    // Content-Length may be missing or inaccurate, including after decompression.
    // Stop reading at the limit instead of buffering the entire remote response.
    const bytes = await readImageBytes(response);
    if (bytes === null)
      return { ok: false, code: "ATTACHMENT_TOO_LARGE", status: 413, trace };
    const detected = detectedImageMime(new Uint8Array(bytes));
    const declared = (response.headers.get("content-type") ?? "").split(";", 1)[0].trim().toLowerCase();
    const expected = expectedMediaType.toLowerCase();
    if (!detected || !SAFE_IMAGE_MEDIA_TYPES.has(detected)
      || (SAFE_IMAGE_MEDIA_TYPES.has(expected) && expected !== detected)
      || (declared !== "application/octet-stream" && declared && SAFE_IMAGE_MEDIA_TYPES.has(declared) && declared !== detected)
      || (declared && declared !== "application/octet-stream" && !SAFE_IMAGE_MEDIA_TYPES.has(declared)))
      return { ok: false, code: "ATTACHMENT_BINARY_UNSAFE", status: 415, trace };
    return { ok: true, bytes, mediaType: detected, trace };
  }
  return { ok: false, code: "DOWNLOAD_REDIRECT_LIMIT", status: 502, trace };
}
