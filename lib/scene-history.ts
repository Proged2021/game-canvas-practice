// 場面編集の履歴をメモリに持ち、元に戻す・やり直す操作を支えるファイルです。

// SceneEditSnapshotで扱う項目を定義する。主な項目はtitle・markdown。
export type SceneEditSnapshot = {
  title: string;
  markdown: string;
};

// SceneHistoryで扱う項目を定義する。主な項目はpast・present・future・lastEditAt。
export type SceneHistory = {
  past: SceneEditSnapshot[];
  present: SceneEditSnapshot;
  future: SceneEditSnapshot[];
  lastEditAt: number;
  lastGroupKey: string;
};

export const SCENE_HISTORY_LIMIT = 100;
export const SCENE_HISTORY_GROUP_MS = 700;

// sameSnapshotはa・bを受け取り、returnに書いた結果を呼び出し元へ渡す。
function sameSnapshot(a: SceneEditSnapshot, b: SceneEditSnapshot) {
  return a.title === b.title && a.markdown === b.markdown;
}

// createSceneHistoryはpresentを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function createSceneHistory(present: SceneEditSnapshot): SceneHistory {
  return { past: [], present, future: [], lastEditAt: 0, lastGroupKey: "" };
}

// recordSceneEditはhistory・next・groupKeyを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function recordSceneEdit(
  history: SceneHistory,
  next: SceneEditSnapshot,
  groupKey: string,
  now = Date.now(),
): SceneHistory {
  // 「sameSnapshot(history.present, next)」の場合は、ここで結果を返して後続の処理に進まない。
  if (sameSnapshot(history.present, next)) return history;
  const grouped =
    history.future.length === 0 &&
    history.lastGroupKey === groupKey &&
    now - history.lastEditAt <= SCENE_HISTORY_GROUP_MS;
  const past = grouped
    ? history.past
    : [...history.past, history.present].slice(-SCENE_HISTORY_LIMIT);
  return {
    past,
    present: next,
    future: [],
    lastEditAt: now,
    lastGroupKey: groupKey,
  };
}

// undoSceneEditはhistoryを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function undoSceneEdit(history: SceneHistory): SceneHistory | null {
  const previous = history.past.at(-1);
  // 「!previous」の場合は、ここで結果を返して後続の処理に進まない。
  if (!previous) return null;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future].slice(0, SCENE_HISTORY_LIMIT),
    lastEditAt: 0,
    lastGroupKey: "",
  };
}

// redoSceneEditはhistoryを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function redoSceneEdit(history: SceneHistory): SceneHistory | null {
  const next = history.future[0];
  // 「!next」の場合は、ここで結果を返して後続の処理に進まない。
  if (!next) return null;
  return {
    past: [...history.past, history.present].slice(-SCENE_HISTORY_LIMIT),
    present: next,
    future: history.future.slice(1),
    lastEditAt: 0,
    lastGroupKey: "",
  };
}
