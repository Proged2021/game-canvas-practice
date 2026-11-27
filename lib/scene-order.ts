// 場面の並び順を安定させ、削除後に選ぶ場面を決めるファイルです。

// OrderedSceneで扱う項目を定義する。主な項目はid・position。
export type OrderedScene = { id: string; position: number };

// chooseSceneAfterDeletionはscenes・deletedIdを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function chooseSceneAfterDeletion<T extends OrderedScene>(scenes: T[], deletedId: string) {
  const index = scenes.findIndex((scene) => scene.id === deletedId);
  // 「index < 0」の場合は、ここで結果を返して後続の処理に進まない。
  if (index < 0) return scenes[0] ?? null;
  return scenes[index + 1] ?? scenes[index - 1] ?? null;
}

// 比較条件に従って配列の順序を決める。
export function stableSceneOrder<T extends OrderedScene>(scenes: T[]) {
  return [...scenes].sort((left, right) => left.position - right.position || left.id.localeCompare(right.id));
}
