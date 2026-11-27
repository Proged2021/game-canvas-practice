// 本文内の画像参照を見つけ、挿入・削除・リンク先の書き換えを行うファイルです。

// LocalImageSlotで扱う項目を定義する。主な項目はslotKey・label・src・aliases。src・aliasesは省略できる。
export type LocalImageSlot = {
  slotKey: string;
  label: string;
  src?: string | null;
  aliases?: string[];
};

// LocalMarkdownImageで扱う項目を定義する。主な項目はstart・end・alt・source。
export type LocalMarkdownImage = {
  start: number;
  end: number;
  alt: string;
  source: string;
  syntax: "markdown" | "html";
};

function decodeOnce(value: string) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try { return decodeURIComponent(value); } catch { return value; }
}

// normalizeLocalImageFilenameの中で行うこと。
// ・文字列の前後にある空白を取り除く。
// ・条件を満たす要素だけを残す。
// ・文字やデータの表記を比較できる形にそろえる。
export function normalizeLocalImageFilename(value: string) {
  const decoded = decodeOnce(value.trim()).replace(/[?#].*$/, "").replaceAll("\\", "/");
  const basename = decoded.split("/").filter(Boolean).at(-1) ?? "";
  return basename.normalize("NFKC").toLocaleLowerCase("en-US");
}

function sourceFilename(value: string) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const url = new URL(value, "https://game-canvas.local");
    return normalizeLocalImageFilename(url.pathname);
  } catch {
    return normalizeLocalImageFilename(value);
  }
}

// attributeはtag・nameを受け取り、returnに書いた結果を呼び出し元へ渡す。
function attribute(tag: string, name: string) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return match?.[1] ?? match?.[2] ?? "";
}

// replaceSrcAttributeはtag・valueを受け取り、returnに書いた結果を呼び出し元へ渡す。
function replaceSrcAttribute(tag: string, value: string) {
  const pattern = /(\bsrc\s*=\s*)(?:"[^"]*"|'[^']*')/i;
  // 「pattern.test(tag)」の場合は、ここで結果を返して後続の処理に進まない。
  if (pattern.test(tag)) return tag.replace(pattern, `$1"${value}"`);
  return tag.replace(/\s*\/?>$/, (ending) => ` src="${value}"${ending}`);
}

// 条件を満たす要素だけを残す。
function createSlotMatcher(slots: LocalImageSlot[], includeMissing = false) {
  const candidates = includeMissing ? slots : slots.filter((slot) => Boolean(slot.src));
  const used = new Set<string>();
  return (alt: string, source: string) => {
    const exact = source.trim();
    let match = candidates.find((slot) => !used.has(slot.slotKey) && Boolean(exact) && slot.src === exact);
    const altName = normalizeLocalImageFilename(alt);
    const sourceName = sourceFilename(source);
    if (!match && (altName || sourceName)) {
      match = candidates.find((slot) => {
        if (used.has(slot.slotKey)) return false;
        const label = normalizeLocalImageFilename(slot.label);
        return Boolean(label) && (label === altName || label === sourceName);
      });
    }
    if (!match && (altName || sourceName)) {
      const aliases = candidates.filter(slot => !used.has(slot.slotKey) && (slot.aliases ?? []).some(value => {
        const name = normalizeLocalImageFilename(value);
        return Boolean(name) && (name === altName || name === sourceName);
      }));
      if (aliases.length === 1) match = aliases[0];
    }
    if (match) used.add(match.slotKey);
    return match ?? null;
  };
}

// markdownDestinationはinnerを受け取り、returnに書いた結果を呼び出し元へ渡す。
function markdownDestination(inner: string) {
  const leading = inner.match(/^\s*/)?.[0] ?? "";
  const body = inner.slice(leading.length);
  if (body.startsWith("<")) {
    const end = body.indexOf(">");
    if (end >= 0) {
      const source = body.slice(1, end);
      return {
        source,
        replace: (value: string) => `${leading}<${value}>${body.slice(end + 1)}`,
      };
    }
  }
  const token = body.match(/^\S+/)?.[0] ?? "";
  return {
    source: token,
    replace: (value: string) => `${leading}${value}${body.slice(token.length)}`,
  };
}

/** Returns editable image tokens in document order without resolving or fetching them. */
export function extractLocalMarkdownImages(markdown: string): LocalMarkdownImage[] {
  const images: LocalMarkdownImage[] = [];
  for (const match of markdown.matchAll(/!\[([^\]]*)\]\(([\s\S]*?)\)/g)) {
    const whole = match[0];
    const start = match.index ?? 0;
    images.push({
      start,
      end: start + whole.length,
      alt: match[1] ?? "",
      source: markdownDestination(match[2] ?? "").source,
      syntax: "markdown",
    });
  }
  for (const match of markdown.matchAll(/<img\b[^>]*>/gi)) {
    const whole = match[0];
    const start = match.index ?? 0;
    images.push({
      start,
      end: start + whole.length,
      alt: attribute(whole, "alt") || attribute(whole, "title"),
      source: attribute(whole, "src"),
      syntax: "html",
    });
  }
  return images.sort((left, right) => left.start - right.start);
}

// 文字列の前後にある空白を取り除く。
function safeMarkdownLabel(filename: string) {
  return filename.replace(/[\[\]\r\n]/g, " ").trim() || "画像";
}

// 文字列の前後にある空白を取り除く。
function safeMarkdownDestination(filename: string) {
  return filename.replace(/[<>\r\n]/g, "").trim() || "image";
}

// insertLocalMarkdownImageはmarkdown・position・filenameを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function insertLocalMarkdownImage(markdown: string, position: number, filename: string) {
  const at = Math.max(0, Math.min(markdown.length, position));
  const token = `![${safeMarkdownLabel(filename)}](<${safeMarkdownDestination(filename)}>)`;
  const before = markdown.slice(0, at);
  const after = markdown.slice(at);
  const prefix = before && !before.endsWith("\n") ? "\n\n" : "";
  const suffix = after && !after.startsWith("\n") ? "\n\n" : "";
  const value = `${before}${prefix}${token}${suffix}${after}`;
  return { markdown: value, cursor: before.length + prefix.length + token.length };
}

// removeLocalMarkdownImageはmarkdown・imageを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function removeLocalMarkdownImage(markdown: string, image: Pick<LocalMarkdownImage, "start" | "end">) {
  const start = Math.max(0, Math.min(markdown.length, image.start));
  const end = Math.max(start, Math.min(markdown.length, image.end));
  return `${markdown.slice(0, start)}${markdown.slice(end)}`.replace(/\n{3,}/g, "\n\n");
}

/** Associates each local image token with its current image-manager slot. */
export function linkLocalMarkdownImages(markdown: string, slots: LocalImageSlot[]) {
  const matchSlot = createSlotMatcher(slots, true);
  return extractLocalMarkdownImages(markdown).map((image) => ({
    ...image,
    slot: matchSlot(image.alt, image.source),
  }));
}

/** Replace empty or stale Markdown image destinations with the current protected asset URL. */
export function rewriteLocalMarkdownImageSources(markdown: string, slots: LocalImageSlot[]) {
  const matchSlot = createSlotMatcher(slots);
  return markdown.replace(/!\[([^\]]*)\]\(([\s\S]*?)\)/g, (whole, alt: string, inner: string) => {
    const destination = markdownDestination(inner);
    const slot = matchSlot(alt, destination.source);
    return slot?.src ? `![${alt}](${destination.replace(slot.src)})` : whole;
  });
}

/** Replace local HTML image destinations for legacy local-edit rows. */
export function rewriteLocalHtmlImageSources(html: string, slots: LocalImageSlot[]) {
  const matchSlot = createSlotMatcher(slots);
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const slot = matchSlot(attribute(tag, "alt"), attribute(tag, "src"));
    return slot?.src ? replaceSrcAttribute(tag, slot.src) : tag;
  });
}
