// ワークスペース削除の確認・送信・完了後の表示を管理するファイルです。

"use client";

import { useRef, useState, type MouseEvent } from "react";
import type { WorkspaceSummary } from "@/lib/db";

// useWorkspaceDeletionで画面で使う値と、その値を更新する関数を用意する。
export function useWorkspaceDeletion({ visibleItems, query, removeWorkspace }: {
  visibleItems: WorkspaceSummary[];
  query: string;
  removeWorkspace(slug: string): void;
}) {
  // deleteTargetが現在の状態、setDeleteTargetがその更新をReactへ知らせる関数。
  const [deleteTarget, setDeleteTarget] = useState<WorkspaceSummary | null>(null);
  // deleteConfirmationが現在の状態、setDeleteConfirmationがその更新をReactへ知らせる関数。
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  // deleteErrorが現在の状態、setDeleteErrorがその更新をReactへ知らせる関数。
  const [deleteError, setDeleteError] = useState("");
  // deletingが現在の状態、setDeletingがその更新をReactへ知らせる関数。
  const [deleting, setDeleting] = useState(false);
  // noticeが現在の状態、setNoticeがその更新をReactへ知らせる関数。
  const [notice, setNotice] = useState("");
  const workspaceLinkRefs = useRef(new Map<string, HTMLAnchorElement>());

  function openDeleteDialog(event: MouseEvent<HTMLButtonElement>, item: WorkspaceSummary) {
    event.preventDefault();
    event.stopPropagation();
    if (item.role !== "owner") return;
    setDeleteConfirmation("");
    setDeleteError("");
    setDeleteTarget(item);
  }

  function onOpenChange(value: boolean) {
    if (!value && !deleting) {
      setDeleteTarget(null);
      setDeleteConfirmation("");
      setDeleteError("");
    }
  }

  async function deleteWorkspace() {
    if (!deleteTarget || deleting || deleteConfirmation !== deleteTarget.name) return;
    setDeleting(true);
    setDeleteError("");
    const target = deleteTarget;
    const targetIndex = visibleItems.findIndex((item) => item.slug === target.slug);
    const nextFocusSlug = visibleItems[targetIndex + 1]?.slug ?? visibleItems[targetIndex - 1]?.slug ?? null;
    try {
      const response = await fetch(`/api/workspaces/${encodeURIComponent(target.slug)}`, {
        method: "DELETE",
        headers: { "content-type": "application/json", "x-plotline-csrf": "delete-workspace" },
        body: JSON.stringify({ confirmName: deleteConfirmation }),
      });
      const result = (await response.json()) as { error?: string; ok?: boolean };
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "ワークスペースを削除できませんでした。もう一度お試しください");
      }
      removeWorkspace(target.slug);
      setDeleteTarget(null);
      setDeleteConfirmation("");
      setNotice("ワークスペースを削除しました");
      window.setTimeout(() => {
        if (nextFocusSlug) {
          workspaceLinkRefs.current.get(nextFocusSlug)?.focus();
        } else {
          document.getElementById(query ? "workspace-search" : "dashboard-create-workspace")?.focus();
        }
      }, 0);
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : "ワークスペースを削除できませんでした。もう一度お試しください");
    } finally { setDeleting(false); }
  }

  return { deleteTarget, deleteConfirmation, setDeleteConfirmation, deleteError, deleting, notice,
    workspaceLinkRefs, openDeleteDialog, onOpenChange, deleteWorkspace };
}

// WorkspaceDeletionControllerは、引数などに使う値の形を表す。右辺でどの型を組み合わせているか確認する。
export type WorkspaceDeletionController = ReturnType<typeof useWorkspaceDeletion>;
