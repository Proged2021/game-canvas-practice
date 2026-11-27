// Markdown表示で使う改行・囲み説明・URLの扱いを整えるファイルです。

// MdastNodeで扱う項目を定義する。主な項目はtype・value・children・data。value・childrenは省略できる。
type MdastNode = {
  type: string;
  value?: string;
  children?: MdastNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
  };
};

const CALLOUT_LABELS = {
  NOTE: "メモ",
  TIP: "ヒント",
  IMPORTANT: "重要",
  WARNING: "警告",
  CAUTION: "注意",
} as const;

// CalloutKindは、引数などに使う値の形を表す。右辺でどの型を組み合わせているか確認する。
export type CalloutKind = keyof typeof CALLOUT_LABELS;

function visitChildren(node: MdastNode, visitor: (node: MdastNode) => void) {
  visitor(node);
  // node.children ?? []の要素を1つずつ取り出して処理する。
  for (const child of node.children ?? []) visitChildren(child, visitor);
}

/** CommonMark soft breaks are promoted to explicit break nodes without changing source text. */
export function remarkPlotlineBreaks() {
  return (tree: MdastNode) => {
    const splitText = (node: MdastNode) => {
      if (!node.children) return;
      const next: MdastNode[] = [];
      for (const child of node.children) {
        if (child.type !== "text" || !child.value?.includes("\n")) {
          next.push(child);
          continue;
        }
        const parts = child.value.split("\n");
        parts.forEach((part, index) => {
          if (part) next.push({ ...child, value: part });
          if (index < parts.length - 1) next.push({ type: "break" });
        });
      }
      node.children = next;
    };
    visitChildren(tree, splitText);
  };
}

/** GitHub-style alerts: `> [!NOTE]` through `> [!CAUTION]`. */
export function remarkPlotlineCallouts() {
  return (tree: MdastNode) => {
    visitChildren(tree, (node) => {
      if (node.type !== "blockquote") return;
      const firstParagraph = node.children?.[0];
      const firstText = firstParagraph?.type === "paragraph" ? firstParagraph.children?.[0] : undefined;
      if (firstText?.type !== "text" || !firstText.value) return;
      const match = firstText.value.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\n|\s+|$)/i);
      if (!match) return;
      const kind = match[1].toUpperCase() as CalloutKind;
      const remainder = firstText.value.slice(match[0].length);
      if (remainder) firstText.value = remainder;
      else firstParagraph!.children!.shift();
      if (firstParagraph?.children?.length === 0) node.children!.shift();
      node.data = {
        ...node.data,
        hName: "aside",
        hProperties: {
          className: [`markdown-callout`, `markdown-callout-${kind.toLowerCase()}`],
          role: "note",
          "data-callout-type": kind,
          "aria-label": CALLOUT_LABELS[kind],
        },
      };
      node.children!.unshift({
        type: "paragraph",
        data: { hProperties: { className: ["markdown-callout-title"] } },
        children: [{ type: "strong", children: [{ type: "text", value: CALLOUT_LABELS[kind] }] }],
      });
    });
  };
}

// normalizeMarkdownForRenderingはmarkdownを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function normalizeMarkdownForRendering(markdown: string) {
  return markdown.replace(/\r\n?/g, "\n");
}

// 文字列の前後にある空白を取り除く。
export function safeMarkdownUrl(url: string) {
  // 文字列の前後にある空白を取り除く。得られた値をvalueに入れる。
  const value = url.trim();
  if (value.startsWith("//")) return "";
  if (/^(?:#|\/|\.\/|\.\.\/|\?)/.test(value)) return value;
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const parsed = new URL(value);
    return ["http:", "https:", "mailto:"].includes(parsed.protocol) ? value : "";
  } catch {
    return "";
  }
}
