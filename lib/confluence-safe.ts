// ConfluenceのURL・ページID・HTML・画像参照を解析し、安全に扱う形へ整えるファイルです。

import sanitizeHtml from "sanitize-html";

// buildAtlassianAuthorizeUrlはclientId・redirectUri・stateを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function buildAtlassianAuthorizeUrl(clientId: string, redirectUri: string, state: string) {
  const url = new URL("https://auth.atlassian.com/authorize");
  url.search = new URLSearchParams({
    audience: "api.atlassian.com",
    client_id: clientId,
    scope: "read:page:confluence read:attachment:confluence offline_access",
    redirect_uri: redirectUri,
    state,
    response_type: "code",
    prompt: "consent",
  }).toString();
  return url;
}

// ParsedConfluencePageで扱う項目を定義する。主な項目はpageId・originalUrl・shortUrl。
export type ParsedConfluencePage = {
  pageId: string | null;
  originalUrl: string | null;
  shortUrl: string | null;
};

// isAtlassianCloudHostはhostnameを受け取り、returnに書いた結果を呼び出し元へ渡す。
function isAtlassianCloudHost(hostname: string) {
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+atlassian\.net$/i.test(hostname);
}

// 文字列の前後にある空白を取り除く。
export function parseConfluencePage(input: string): ParsedConfluencePage | null {
  // 文字列の前後にある空白を取り除く。得られた値をtrimmedに入れる。
  const trimmed = input.trim();
  if (/^\d{1,30}$/.test(trimmed)) return { pageId: trimmed, originalUrl: null, shortUrl: null };
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !isAtlassianCloudHost(url.hostname)) return null;
    let pathname: string;
    // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
    try { pathname = decodeURIComponent(url.pathname); } catch { return null; }
    const pathMatch = pathname.match(/\/(?:wiki\/)?spaces\/[^/]+\/pages\/(\d{1,30})(?:\/|$)/i)
      ?? pathname.match(/\/(?:wiki\/)?pages\/(\d{1,30})(?:\/|$)/i);
    const queryId = url.searchParams.get("pageId") ?? url.searchParams.get("homepageId");
    const pageId = pathMatch?.[1] ?? (queryId && /^\d{1,30}$/.test(queryId) ? queryId : null);
    // 「pageId」の場合は、ここで結果を返して後続の処理に進まない。
    if (pageId) return { pageId, originalUrl: url.toString(), shortUrl: null };
    if (/^\/(?:wiki\/)?x\/[A-Za-z0-9_-]{1,128}\/?$/i.test(pathname))
      return { pageId: null, originalUrl: url.toString(), shortUrl: url.toString() };
    return null;
  } catch { return null; }
}

// extractPageIdはinputを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function extractPageId(input: string) { return parseConfluencePage(input)?.pageId ?? null; }

export async function resolveConfluenceShortUrl(
  shortUrl: string,
  allowedCloudUrl: string,
  fetcher: typeof fetch = fetch,
) {
  const allowedHost = new URL(allowedCloudUrl).hostname;
  let current = new URL(shortUrl);
  if (!isAtlassianCloudHost(current.hostname) || current.hostname !== allowedHost)
    throw new Error("SHORT_LINK_SITE_MISMATCH");

  for (let hop = 0; hop < 5; hop += 1) {
    const parsed = parseConfluencePage(current.toString());
    if (parsed?.pageId) return { pageId: parsed.pageId, originalUrl: shortUrl };
    const response = await fetcher(current.toString(), {
      method: "GET",
      redirect: "manual",
      headers: { accept: "text/html" },
    });
    if (response.status < 300 || response.status >= 400) throw new Error("SHORT_LINK_UNRESOLVED");
    const location = response.headers.get("location");
    if (!location) throw new Error("SHORT_LINK_UNRESOLVED");
    const next = new URL(location, current);
    if (next.protocol !== "https:" || next.hostname !== allowedHost || next.username || next.password || next.port)
      throw new Error("SHORT_LINK_UNSAFE_REDIRECT");
    current = next;
  }
  throw new Error("SHORT_LINK_TOO_MANY_REDIRECTS");
}

function absolute(value: string, base: string, image = false) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const url = new URL(value, base);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
    if (!image && url.protocol === "mailto:") return url.toString();
    return "";
  } catch { return ""; }
}

// sanitizeConfluenceHtmlはhtml・baseUrl・imageResolverを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function sanitizeConfluenceHtml(
  html: string,
  baseUrl: string,
  imageResolver?: (absoluteSource: string, attributes: Record<string, string>) => string | null | {
    src: string | null;
    attributes?: Record<string, string>;
  },
) {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "figure", "figcaption", "details", "summary", "time", "mark", "thead", "tbody", "tfoot"]),
    allowedAttributes: {
      "*": ["class", "title", "data-layout", "data-local-id"],
      a: ["href", "name", "target", "rel", "class", "title"],
      img: ["src", "alt", "title", "width", "height", "class", "loading", "data-confluence-slot", "data-confluence-slot-label"],
      td: ["colspan", "rowspan"], th: ["colspan", "rowspan", "scope"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    disallowedTagsMode: "discard",
    transformTags: {
      a: (_tag, attrs) => ({ tagName: "a", attribs: { ...attrs, href: absolute(attrs.href ?? "", baseUrl), target: "_blank", rel: "noopener noreferrer" } }),
      img: (_tag, attrs) => {
        const source = absolute(attrs.src ?? "", baseUrl, true);
        const resolved = imageResolver ? imageResolver(source, attrs) : source;
        const rewritten = resolved && typeof resolved === "object" ? resolved.src : resolved;
        const extra = resolved && typeof resolved === "object" ? resolved.attributes ?? {} : {};
        return { tagName: "img", attribs: {
          ...attrs,
          ...extra,
          src: rewritten ?? "",
          alt: attrs.alt || (rewritten ? "" : "画像を表示できません"),
          title: attrs.title || (rewritten ? "" : "画像を表示できません"),
          class: `${attrs.class ?? ""}${rewritten ? "" : " confluence-image-unavailable"}`.trim(),
          loading: "lazy",
        } };
      },
    },
  });
}

export const SAFE_IMAGE_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

export const MAX_CONFLUENCE_IMAGE_BYTES = 10 * 1024 * 1024;

// ConfluenceAttachmentDescriptorで扱う項目を定義する。主な項目はid・title・fileName・fileId。
export type ConfluenceAttachmentDescriptor = {
  id: string;
  title: string;
  fileName?: string;
  fileId?: string;
  pageId: string;
  mediaType: string;
  fileSize: number;
  downloadLink: string;
};

// decodeHtmlEntitiesはvalueを受け取り、returnに書いた結果を呼び出し元へ渡す。
function decodeHtmlEntities(value: string) {
  const named: Record<string, string> = {
    amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  };
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, entity: string) => {
    if (entity[0] !== "#") return named[entity.toLowerCase()] ?? whole;
    const point = entity[1].toLowerCase() === "x"
      ? Number.parseInt(entity.slice(2), 16)
      : Number.parseInt(entity.slice(1), 10);
    try { return Number.isFinite(point) ? String.fromCodePoint(point) : whole; }
    catch { return whole; }
  });
}

// repeatedlyDecodeURIComponentはvalueを受け取り、returnに書いた結果を呼び出し元へ渡す。
function repeatedlyDecodeURIComponent(value: string) {
  let current = value;
  for (let index = 0; index < 3; index += 1) {
    try {
      const decoded = decodeURIComponent(current);
      if (decoded === current) break;
      current = decoded;
    } catch { break; }
  }
  return current;
}

// normalizeConfluenceFilenameの中で行うこと。
// ・文字やデータの表記を比較できる形にそろえる。
// ・文字列の前後にある空白を取り除く。
export function normalizeConfluenceFilename(value: string) {
  return repeatedlyDecodeURIComponent(decodeHtmlEntities(value.trim()))
    .normalize("NFKC")
    .toLocaleLowerCase("en-US");
}

// 条件を満たす要素だけを残す。
function sourceFilename(source: string) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const url = new URL(source, "https://confluence.invalid");
    const explicit = url.searchParams.get("filename") ?? url.searchParams.get("fileName");
    // 「explicit」の場合は、ここで結果を返して後続の処理に進まない。
    if (explicit) return normalizeConfluenceFilename(explicit);
    const pathname = url.pathname;
    const filename = pathname.split("/").filter(Boolean).at(-1) ?? "";
    return normalizeConfluenceFilename(filename);
  } catch { return ""; }
}

// attributeValueはattributes・localNameを受け取り、returnに書いた結果を呼び出し元へ渡す。
function attributeValue(attributes: string, localName: string) {
  const escaped = localName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = attributes.match(new RegExp(`(?:[\\w.-]+:)?${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? decodeHtmlEntities(match[1] ?? match[2] ?? "") : "";
}

// ConfluenceImageReferenceで扱う項目を定義する。主な項目はfilename・normalizedFilename・attachmentId・fileId。attachmentId・fileIdは省略できる。
export type ConfluenceImageReference = {
  filename: string;
  normalizedFilename: string;
  attachmentId?: string;
  fileId?: string;
  sourceUrl?: string;
};

// extractConfluenceStorageImageReferencesはstorageHtmlを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function extractConfluenceStorageImageReferences(storageHtml: string) {
  const references: ConfluenceImageReference[] = [];
  const imagePattern = /<(?:[\w.-]+:)?image\b([^>]*)>([\s\S]*?)<\/(?:[\w.-]+:)?image\s*>/gi;
  // storageHtml.matchAll(imagePattern)の要素を1つずつ取り出して処理する。
  for (const imageMatch of storageHtml.matchAll(imagePattern)) {
    const inner = imageMatch[2];
    const attachment = inner.match(/<(?:[\w.-]+:)?attachment\b([^>]*)\/?\s*>/i);
    if (!attachment) continue;
    const filename = attributeValue(attachment[1], "filename");
    if (!filename) continue;
    references.push({
      filename,
      normalizedFilename: normalizeConfluenceFilename(filename),
      attachmentId: attributeValue(attachment[1], "attachment-id") || undefined,
      fileId: attributeValue(attachment[1], "file-id") || undefined,
    });
  }
  return references;
}

// extractConfluenceHtmlImageReferencesはhtml・baseUrlを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function extractConfluenceHtmlImageReferences(html: string, baseUrl: string) {
  const references: ConfluenceImageReference[] = [];
  for (const match of html.matchAll(/<img\b([^>]*)>/gi)) {
    const attributes = match[1];
    const rawSource = attributeValue(attributes, "src");
    const filename = attributeValue(attributes, "data-linked-resource-default-alias")
      || attributeValue(attributes, "alt")
      || attributeValue(attributes, "title")
      || sourceFilename(rawSource);
    if (!filename && !rawSource) continue;
    references.push({
      filename,
      normalizedFilename: normalizeConfluenceFilename(filename),
      attachmentId: attributeValue(attributes, "data-attachment-id")
        || attributeValue(attributes, "data-linked-resource-id")
        || undefined,
      fileId: attributeValue(attributes, "data-media-id") || undefined,
      sourceUrl: rawSource ? absolute(rawSource, baseUrl, true) : undefined,
    });
  }
  return references;
}

// JSON文字列をJavaScriptの値へ戻す。
export function extractConfluenceAdfImageReferences(value: unknown) {
  let root: unknown = value;
  if (typeof value === "string") {
    try { root = JSON.parse(value); } catch { return []; }
  }
  const references: ConfluenceImageReference[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    const attrs = record.attrs && typeof record.attrs === "object"
      ? record.attrs as Record<string, unknown>
      : undefined;
    if (record.type === "media" && attrs) {
      const filename = typeof attrs.alt === "string" ? attrs.alt
        : typeof attrs.filename === "string" ? attrs.filename
          : typeof attrs.name === "string" ? attrs.name : "";
      const attachmentId = typeof attrs.id === "string" ? attrs.id : undefined;
      const fileId = typeof attrs.fileId === "string" ? attrs.fileId : attachmentId;
      const sourceUrl = typeof attrs.url === "string" ? attrs.url
        : typeof attrs.src === "string" ? attrs.src : undefined;
      if (filename || attachmentId || sourceUrl) references.push({
        filename,
        normalizedFilename: normalizeConfluenceFilename(filename),
        attachmentId,
        fileId,
        sourceUrl,
      });
    }
    for (const child of Object.values(record)) {
      if (Array.isArray(child)) child.forEach(walk);
      else if (child && typeof child === "object") walk(child);
    }
  };
  walk(root);
  return references;
}

// storageImagesToViewHtmlはhtml・baseUrl・pageIdを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function storageImagesToViewHtml(html: string, baseUrl: string, pageId: string) {
  return html.replace(
    /<(?:[\w.-]+:)?image\b([^>]*)>([\s\S]*?)<\/(?:[\w.-]+:)?image\s*>/gi,
    (whole, imageAttributes: string, inner: string) => {
      const attachment = inner.match(/<(?:[\w.-]+:)?attachment\b([^>]*)\/?\s*>/i);
      if (!attachment) return whole;
      const filename = attributeValue(attachment[1], "filename");
      if (!filename) return whole;
      const width = attributeValue(imageAttributes, "width").match(/^\d+$/)?.[0];
      const height = attributeValue(imageAttributes, "height").match(/^\d+$/)?.[0];
      const attachmentId = attributeValue(attachment[1], "attachment-id");
      const source = new URL(`/wiki/download/attachments/${pageId}/${encodeURIComponent(filename)}`, baseUrl).toString();
      const safeAlt = filename.replace(/[&<>"']/g, "");
      return `<img src="${source}" alt="${safeAlt}"${attachmentId ? ` data-attachment-id="${attachmentId.replace(/[^A-Za-z0-9_-]/g, "")}"` : ""}${width ? ` width="${width}"` : ""}${height ? ` height="${height}"` : ""}>`;
    },
  );
}

function sourcePageId(source: string) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try { return new URL(source).pathname.match(/\/(?:wiki\/)?download\/attachments\/(\d{1,30})(?:\/|$)/i)?.[1] ?? ""; }
  catch { return ""; }
}

// sourceTokensの中で行うこと。
// ・各要素を変換して新しい配列を作る。
// ・条件を満たす要素だけを残す。
function sourceTokens(source: string) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const url = new URL(source);
    return new Set([
      ...url.pathname.split("/").filter(Boolean),
      ...url.searchParams.values(),
    ].map((value) => repeatedlyDecodeURIComponent(value)));
  } catch { return new Set<string>(); }
}

// attachmentNamesの中で行うこと。
// ・各要素を変換して新しい配列を作る。
// ・条件を満たす要素だけを残す。
function attachmentNames(item: ConfluenceAttachmentDescriptor) {
  const values = [item.title, item.fileName, sourceFilename(item.downloadLink)];
  return new Set(values.filter((value): value is string => typeof value === "string" && value !== "").map(normalizeConfluenceFilename));
}

// 条件を満たす要素だけを残す。
export function sanitizeConfluenceHtmlWithAttachments(
  html: string,
  baseUrl: string,
  attachments: ConfluenceAttachmentDescriptor[],
  proxyPrefix: string,
  storageHtml = "",
) {
  // 条件を満たす要素だけを残す。得られた値をsafeAttachmentsに入れる。
  const safeAttachments = attachments.filter((item) =>
    SAFE_IMAGE_MEDIA_TYPES.has(item.mediaType.toLowerCase())
    && Number.isFinite(item.fileSize)
    && item.fileSize >= 0
    && item.fileSize <= MAX_CONFLUENCE_IMAGE_BYTES,
  );
  let missingImages = 0;
  const pageId = safeAttachments[0]?.pageId ?? attachments[0]?.pageId ?? "";
  const storageReferences = extractConfluenceStorageImageReferences(storageHtml || html);
  const normalizedHtml = pageId ? storageImagesToViewHtml(html, baseUrl, pageId) : html;
  let imageIndex = 0;
  let matchedImages = 0;
  const sanitizedHtml = sanitizeConfluenceHtml(normalizedHtml, baseUrl, (source, attributes) => {
    const storageReference = storageReferences[imageIndex++];
    const filename = sourceFilename(source);
    let attachmentId = "";
    try { attachmentId = new URL(source).searchParams.get("attachmentId") ?? ""; } catch { /* invalid source */ }
    attachmentId ||= attributes["data-attachment-id"] ?? attributes["data-linked-resource-id"] ?? "";
    const attributeFilename = normalizeConfluenceFilename(
      attributes["data-linked-resource-default-alias"] || attributes.alt || attributes.title || "",
    );
    const tokens = sourceTokens(source);
    const referencedPageId = sourcePageId(source);
    const match = safeAttachments.find((item) => {
      const names = attachmentNames(item);
      return item.id === attachmentId
        || Boolean(item.fileId && (tokens.has(item.fileId) || item.fileId === attributes["data-media-id"]))
        || Boolean(filename && names.has(filename))
        || Boolean(attributeFilename && names.has(attributeFilename))
        || Boolean(storageReference && (
          item.id === storageReference.attachmentId
          || item.fileId === storageReference.fileId
          || names.has(storageReference.normalizedFilename)
        ))
        || Boolean(referencedPageId === item.pageId && names.has(filename));
    });
    if (!match) { missingImages += 1; return null; }
    matchedImages += 1;
    return `${proxyPrefix}/${encodeURIComponent(match.id)}`;
  });
  return { html: sanitizedHtml, missingImages, matchedImages, imageReferences: imageIndex, safeAttachments };
}

// atlassianErrorはstatusを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function atlassianError(status: number) {
  // 「status === 401」の場合は、ここで結果を返して後続の処理に進まない。
  if (status === 401) return "Confluenceの再認証が必要です";
  // 「status === 403」の場合は、ここで結果を返して後続の処理に進まない。
  if (status === 403) return "Confluenceページを読む権限がありません";
  // 「status === 404」の場合は、ここで結果を返して後続の処理に進まない。
  if (status === 404) return "指定したConfluenceページが見つかりません";
  // 「status === 429」の場合は、ここで結果を返して後続の処理に進まない。
  if (status === 429) return "Confluenceの利用上限に達しました。しばらくして再試行してください";
  // 「status >= 500」の場合は、ここで結果を返して後続の処理に進まない。
  if (status >= 500) return "Atlassian側で障害が発生しています。時間をおいて再試行してください";
  return "Confluenceページを取得できませんでした";
}
