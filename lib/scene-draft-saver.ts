// 場面メモの未保存内容・保存中処理・競合を追跡し、保存完了まで管理するファイルです。

// DraftSaveStateで受け付ける値を「saved」「saving」「dirty」「conflict」「error」に限定する。
export type DraftSaveState = "saved" | "saving" | "dirty" | "conflict" | "error";
// SceneDraftで扱う項目を定義する。主な項目はid・title・markdown・revision。
export type SceneDraft = { id: string; title: string; markdown: string; revision: number };

export class SceneSaveConflict<T extends SceneDraft> extends Error {
  readonly current: T | null;
  constructor(current: T | null) {
    super("別のユーザーが先に更新しました。手元の編集は保持されています。");
    this.current = current;
  }
}

/** Keeps drafts in memory until an acknowledged save. Never persists browser storage. */
export class SceneDraftSaver<T extends SceneDraft> {
  private dirty = new Set<string>();
  private conflicts = new Map<string, T | null>();
  private failures = new Map<string, Error>();
  private operations = new Map<string, Promise<void>>();
  private generations = new Map<string, number>();

  private readonly options: {
    get: (id: string) => T | undefined;
    persist: (snapshot: T) => Promise<T>;
    acknowledge: (snapshot: T, saved: T) => void;
    changed: (state: DraftSaveState) => void;
    failed: (id: string, error: Error) => void;
    conflicted: (id: string, current: T | null) => void;
  };
  constructor(options: SceneDraftSaver<T>["options"]) { this.options = options; }

  get state(): DraftSaveState {
    if (this.conflicts.size) return "conflict";
    if (this.failures.size) return "error";
    if (this.operations.size) return "saving";
    return this.dirty.size ? "dirty" : "saved";
  }
  get pendingIds() { return [...this.dirty]; }
  // hasPendingはidを受け取り、returnに書いた結果を呼び出し元へ渡す。
  hasPending(id?: string) { return id ? this.dirty.has(id) : this.dirty.size > 0; }
  // isConflictedはidを受け取り、returnに書いた結果を呼び出し元へ渡す。
  isConflicted(id: string) { return this.conflicts.has(id); }
  markDirty(id: string) {
    this.dirty.add(id);
    this.failures.delete(id);
    this.options.changed(this.state);
  }
  forget(id: string) {
    this.generations.set(id, (this.generations.get(id) ?? 0) + 1);
    this.dirty.delete(id);
    this.conflicts.delete(id);
    this.failures.delete(id);
    this.options.changed(this.state);
  }
  resolve(id: string, keepDraft: boolean) {
    this.conflicts.delete(id);
    this.failures.delete(id);
    if (keepDraft) this.dirty.add(id);
    else this.dirty.delete(id);
    this.options.changed(this.state);
  }
  // saveはidを受け取り、returnに書いた結果を呼び出し元へ渡す。
  save(id: string): Promise<void> {
    const running = this.operations.get(id);
    // 「running」の場合は、ここで結果を返して後続の処理に進まない。
    if (running) return running;
    // 「this.conflicts.has(id)」の場合は、ここで結果を返して後続の処理に進まない。
    if (this.conflicts.has(id)) return Promise.reject(new SceneSaveConflict(this.conflicts.get(id) ?? null));
    // 「!this.dirty.has(id)」の場合は、ここで結果を返して後続の処理に進まない。
    if (!this.dirty.has(id)) return Promise.resolve();
    const generation = this.generations.get(id) ?? 0;
    const operation = Promise.resolve().then(async () => {
      this.failures.delete(id);
      this.options.changed(this.state);
      while (this.dirty.has(id)) {
        const snapshot = this.options.get(id);
        if (!snapshot) { this.dirty.delete(id); return; }
        const saved = await this.options.persist({ ...snapshot });
        if (generation !== (this.generations.get(id) ?? 0)) return;
        this.options.acknowledge(snapshot, saved);
        const latest = this.options.get(id);
        if (!latest || (latest.title === saved.title && latest.markdown === saved.markdown)) this.dirty.delete(id);
      }
    }).catch((reason: unknown) => {
      if (generation !== (this.generations.get(id) ?? 0)) return;
      const error = reason instanceof Error ? reason : new Error("保存できませんでした");
      if (error instanceof SceneSaveConflict) {
        this.conflicts.set(id, error.current);
        this.options.conflicted(id, error.current);
      } else this.failures.set(id, error);
      this.options.failed(id, error);
      throw error;
    }).finally(() => {
      if (this.operations.get(id) === operation) this.operations.delete(id);
      this.options.changed(this.state);
    });
    this.operations.set(id, operation);
    this.options.changed(this.state);
    return operation;
  }
  // 各要素を変換して新しい配列を作る。
  async flush() {
    while (this.dirty.size) await Promise.all(this.pendingIds.map((id) => this.save(id)));
  }
}

/** An ordering acknowledgement must never replace a newer title, body or revision. */
export function applyScenePositions<T extends { id: string; position: number }>(
  scenes: T[], positions: Array<{ id: string; position: number }>,
): T[] {
  const byId = new Map(positions.map((scene) => [scene.id, scene.position]));
  return scenes.map((scene) => byId.has(scene.id) ? { ...scene, position: byId.get(scene.id)! } : scene)
    .sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
}

// reconcileFetchedScenesの中で行うこと。
// ・比較条件に従って配列の順序を決める。
// ・各要素を変換して新しい配列を作る。
// ・条件に合う要素があるか調べる。
export function reconcileFetchedScenes<T extends SceneDraft & { position: number }>(
  remote: T[], latest: Map<string, T>, pendingIds: string[], changedWhileFetching: boolean,
): T[] {
  // 「changedWhileFetching」の場合は、ここで結果を返して後続の処理に進まない。
  if (changedWhileFetching) return [...latest.values()].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
  const pending = new Set(pendingIds);
  // 各要素を変換して新しい配列を作る。得られた値をscenesに入れる。
  const scenes = remote.map((scene) => {
    const draft = latest.get(scene.id);
    return draft && (pending.has(scene.id) || draft.revision > scene.revision) ? draft : scene;
  });
  // pendingの要素を1つずつ取り出して処理する。
  for (const id of pending) {
    const draft = latest.get(id);
    if (draft && !scenes.some((scene) => scene.id === id)) scenes.push(draft);
  }
  return scenes;
}

// pendingSceneIdsの中で行うこと。
// ・各要素を変換して新しい配列を作る。
// ・条件を満たす要素だけを残す。
export function pendingSceneIds(right: string[], drafts: Map<string, string>, saved: Map<string, string>, conflicts: Set<string>) {
  return [...new Set([...right, ...conflicts, ...[...drafts]
    .filter(([id, markdown]) => markdown !== saved.get(id)).map(([id]) => id)])];
}
