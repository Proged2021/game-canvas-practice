// AI STUDIOのHTMLに、ワークスペース情報とセッション情報を埋め込むファイルです。

import { LLLM_HTML } from "@/lib/lllm-html";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

// lllmPageはslug・name・sessionTokenを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function lllmPage(slug: string, name: string, sessionToken: string) {
  return LLLM_HTML.replaceAll("__LLLM_WORKSPACE__", () => encodeURIComponent(slug))
    .replaceAll("__LLLM_NAME__", () => escapeHtml(name))
    .replace("<head>", () => `<head><meta name="lllm-session" content="${escapeHtml(sessionToken)}">`);
}
