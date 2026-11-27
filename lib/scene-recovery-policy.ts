// 削除した場面を復元できる期間と、その期限の計算をまとめるファイルです。

export const SCENE_RECOVERY_DAYS = 30;

// sceneRecoveryExpiryはnowを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function sceneRecoveryExpiry(now = new Date()) {
  return new Date(now.getTime() + SCENE_RECOVERY_DAYS * 24 * 60 * 60_000).toISOString();
}
