// 検索語に合う一覧を作り、名前順が選ばれたら並べ替えるファイルです。

import type { WorkspaceSummary } from "@/lib/db";

// WorkspaceOrderで受け付ける値を「updated」「name」に限定する。
export type WorkspaceOrder = "updated" | "name";

// filterAndSortWorkspacesの中で行うこと。
// ・条件を満たす要素だけを残す。
// ・文字列の前後にある空白を取り除く。
// ・文字やデータの表記を比較できる形にそろえる。
export function filterAndSortWorkspaces(items: WorkspaceSummary[], query: string, order: WorkspaceOrder) {
  const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase("ja");
  // 条件を満たす要素だけを残す。得られた値をwordsに入れる。
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  const result = items.filter((item) => words.every((word) => normalize(`${item.name} ${item.slug}`).includes(word)));
  if (order === "name") {
    const collator = new Intl.Collator("ja", { numeric: true, sensitivity: "base" });
    result.sort((left, right) => collator.compare(left.name, right.name) || left.slug.localeCompare(right.slug));
  }
  // The server supplies workspace summaries in descending update order.
  return result;
}
