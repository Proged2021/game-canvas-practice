// ワークスペース一覧の取得・再読み込みと、表示中の一覧の更新を管理するファイルです。

"use client";

import { useCallback, useEffect, useState } from "react";
import type { WorkspaceSummary } from "@/lib/db";

// 最初の一覧を表示し、画面を開いたあとに最新の一覧を取得する。再読み込みと削除の関数も返す。
export function useWorkspaces(initialWorkspaces: WorkspaceSummary[]) {
  // itemsが現在の状態、setItemsがその更新をReactへ知らせる関数。
  const [items, setItems] = useState<WorkspaceSummary[]>(initialWorkspaces);
  // loadingが現在の状態、setLoadingがその更新をReactへ知らせる関数。
  const [loading, setLoading] = useState(false);
  // loadErrorが現在の状態、setLoadErrorがその更新をReactへ知らせる関数。
  const [loadError, setLoadError] = useState("");

  // 依存する値が変わるまで同じ関数を使えるようにする。得られた値をloadに入れる。
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/workspaces", { cache: "no-store" });
      const result = (await response.json()) as { error?: string; workspaces?: WorkspaceSummary[] };
      if (!response.ok) throw new Error(result.error);
      setItems(result.workspaces ?? []);
      setLoadError("");
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "ワークスペースを読み込めませんでした");
    } finally { setLoading(false); }
  }, []);

  // 表示の反映後に動く処理を登録する。
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally starts the initial remote-data load.
    void load();
  }, [load]);

  const removeWorkspace = useCallback((slug: string) => {
    setItems((current) => current.filter((item) => item.slug !== slug));
  }, []);

  function reload() { setLoading(true); void load(); }

  return { items, loading, loadError, reload, removeWorkspace };
}
