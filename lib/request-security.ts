// 更新要求が同じサイトから、想定した形式で送られたかを確認するファイルです。

// validateSameOriginJsonはrequest・csrfValueを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function validateSameOriginJson(request: Request, csrfValue: string) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  return origin === new URL(request.url).origin
    && (!fetchSite || fetchSite === "same-origin")
    && contentType.startsWith("application/json")
    && request.headers.get("x-plotline-csrf") === csrfValue;
}
