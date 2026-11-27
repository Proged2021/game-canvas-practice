// 拡張機能の表示名・分類・検索条件・起動先を整えるファイルです。

import type { Draft, Extension, Tab } from "./types";

export const tabs: Tab[] = ["installed", "catalog", "custom"];
export const actionNames = {
  add: "追加する",
  resume: "利用を再開",
  pause: "利用を停止",
  remove: "ワークスペースから外す",
};
export const emptyDraft = (): Draft => ({ name: "", description: "", url: "", group: "" });
export const displayName = (extension: Extension) => extension.id === "lllm" ? "AI STUDIO" : extension.name;
export const groupName = (extension: Extension) => extension.group || "未分類";
// 文字やデータの表記を比較できる形にそろえる。
const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase("ja");

// matchesの中で行うこと。
// ・文字やデータの表記を比較できる形にそろえる。
// ・すべての要素が条件に合うか調べる。
// ・条件を満たす要素だけを残す。
export function matches(extension: Extension, query: string) {
  // 文字やデータの表記を比較できる形にそろえる。得られた値をtextに入れる。
  const text = normalize(`${displayName(extension)} ${extension.description} ${groupName(extension)}`);
  return normalize(query).trim().split(/\s+/).filter(Boolean).every((word) => text.includes(word));
}

export function appLocation(value?: string) {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    const url = new URL(value ?? "");
    return `${url.hostname}${url.pathname === "/" ? "" : url.pathname}`;
  } catch {
    return "外部アプリ";
  }
}
