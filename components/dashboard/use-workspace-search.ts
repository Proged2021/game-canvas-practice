// 検索語・表示順・絞り込んだ一覧を管理するファイルです。

"use client";

import { useMemo, useState } from "react";
import type { WorkspaceSummary } from "@/lib/db";
import { filterAndSortWorkspaces, type WorkspaceOrder } from "@/lib/dashboard/workspace-filters";

// 依存する値が変わるまで計算結果を使い回す。
export function useWorkspaceSearch(items: WorkspaceSummary[]) {
  // queryが現在の状態、setQueryがその更新をReactへ知らせる関数。
  const [query, setQuery] = useState("");
  // orderが現在の状態、setOrderがその更新をReactへ知らせる関数。
  const [order, setOrder] = useState<WorkspaceOrder>("updated");
  // 依存する値が変わるまで計算結果を使い回す。得られた値をvisibleItemsに入れる。
  const visibleItems = useMemo(() => filterAndSortWorkspaces(items, query, order), [items, query, order]);

  function clearSearch() {
    setQuery("");
    document.getElementById("workspace-search")?.focus();
  }

  return { query, setQuery, order, setOrder, visibleItems, clearSearch };
}
