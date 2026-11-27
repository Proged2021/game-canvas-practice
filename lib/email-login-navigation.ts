// ログイン後の移動先は、このサイト内のアプリ画面だけに限定する。
export function emailLoginReturnTo(value: unknown) {
  // 文字列の相対パスだけを候補にする。外部へ移動できる形や制御文字を含む値は除く。
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f]/.test(value)) return "/";
  // 比較用の仮のURLを基準に解析し、外部サイトや認証用ルートへの移動を止める。
  const url = new URL(value, "https://app.local");
  if (url.origin !== "https://app.local" || /^\/(?:api|login|reset-password|signin-with-chatgpt|signout-with-chatgpt|callback)(?:\/|$)/.test(url.pathname)) return "/";
  // パスとクエリを戻す。例: ワークスペースと、開いていた場面の指定。
  return url.pathname + url.search;
}
