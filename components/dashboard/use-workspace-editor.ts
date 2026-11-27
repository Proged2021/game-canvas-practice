// ワークスペースの作成と複製の入力・送信・結果を管理するファイルです。

"use client";

import { useRef, useState, type FormEvent, type MouseEvent } from "react";
import type { WorkspaceSummary } from "@/lib/db";

// useWorkspaceEditorで画面で使う値と、その値を更新する関数を用意する。
export function useWorkspaceEditor() {
  // nameが現在の状態、setNameがその更新をReactへ知らせる関数。
  const [name, setName] = useState("");
  // slugが現在の状態、setSlugがその更新をReactへ知らせる関数。
  const [slug, setSlug] = useState("");
  // creatingが現在の状態、setCreatingがその更新をReactへ知らせる関数。
  const [creating, setCreating] = useState(false);
  // openが現在の状態、setOpenがその更新をReactへ知らせる関数。
  const [open, setOpen] = useState(false);
  // errorが現在の状態、setErrorがその更新をReactへ知らせる関数。
  const [error, setError] = useState("");
  const [copyTarget, setCopyTarget] = useState<WorkspaceSummary | null>(null);
  const copyRequestId = useRef("");
  const createInFlight = useRef(false);

  function showCreateDialog() {
    setCopyTarget(null);
    setName("");
    setSlug("");
    setError("");
    setOpen(true);
  }

  function openCopyDialog(event: MouseEvent<HTMLButtonElement>, item: WorkspaceSummary) {
    event.preventDefault();
    event.stopPropagation();
    if (item.role !== "owner") return;
    setCopyTarget(item);
    copyRequestId.current = crypto.randomUUID();
    setName(`${item.name}デモ用`.slice(0, 80));
    setSlug("");
    setError("");
    setOpen(true);
  }

  async function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;
    if (createInFlight.current) return;
    setError("");
    if (!name.trim()) return setError("ワークスペース名を入力してください");
    createInFlight.current = true;
    setCreating(true);
    try {
      const response = await fetch(copyTarget
        ? `/api/workspaces/${encodeURIComponent(copyTarget.slug)}/copy`
        : "/api/workspaces", {
        method: "POST",
        headers: copyTarget
          ? { "content-type": "application/json", "x-plotline-csrf": "copy-workspace" }
          : { "content-type": "application/json" },
        body: JSON.stringify(copyTarget ? { name, requestId: copyRequestId.current } : { name, slug }),
      });
      const result = (await response.json()) as { error?: string; workspace: WorkspaceSummary };
      if (!response.ok) throw new Error(result.error);
      location.assign(`/w/${result.workspace.slug}`);
    } catch (e) {
      const message = e instanceof Error ? e.message : copyTarget ? "ワークスペースを複製できませんでした" : "ワークスペースを作成できませんでした";
      setError(message.replace(/スラッグ/g, "ワークスペースのURL"));
      createInFlight.current = false;
      setCreating(false);
    }
  }

  return { name, setName, slug, setSlug, creating, open, setOpen, error, copyTarget, showCreateDialog, openCopyDialog, createWorkspace };
}

// WorkspaceEditorControllerは、引数などに使う値の形を表す。右辺でどの型を組み合わせているか確認する。
export type WorkspaceEditorController = ReturnType<typeof useWorkspaceEditor>;
