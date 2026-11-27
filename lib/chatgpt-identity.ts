// ログイン利用者の情報の形と、ChatGPTログイン用のURLを定義する。
export type ChatGPTUser = {
  email: string;
  userId: string | null;
  // メールでログインした利用者にだけ付く印。
  provider?: "email";
};

const USER_EMAIL_HEADER = "oai-authenticated-user-email";
const USER_ID_HEADER = "oai-authenticated-user-id";
const SIGN_IN_PATH = "/signin-with-chatgpt";
const SIGN_OUT_PATH = "/signout-with-chatgpt";
const CALLBACK_PATH = "/callback";

// 文字列の前後にある空白を取り除く。
export function parseChatGPTUserHeaders(
  requestHeaders: Pick<Headers, "get">,
): ChatGPTUser | null {
  const email = requestHeaders.get(USER_EMAIL_HEADER)?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+$/.test(email)) return null;

  return {
    email,
    userId: normalizeUserId(requestHeaders.get(USER_ID_HEADER)),
  };
}

// 文字列の前後にある空白を取り除く。
function normalizeUserId(value: string | null): string | null {
  const normalized = value?.trim().toLowerCase();
  return normalized && /^[a-z0-9][a-z0-9-]{5,127}$/.test(normalized)
    ? normalized
    : null;
}

// chatGPTSignInPathはreturnToを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function chatGPTSignInPath(returnTo: string): string {
  const safeReturnTo = safeRelativeReturnPath(returnTo);
  return `${SIGN_IN_PATH}?return_to=${encodeURIComponent(safeReturnTo)}`;
}

// chatGPTSignOutPathはreturnToを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function chatGPTSignOutPath(returnTo = "/"): string {
  const safeReturnTo = safeRelativeReturnPath(returnTo);
  return `${SIGN_OUT_PATH}?return_to=${encodeURIComponent(safeReturnTo)}`;
}

// safeRelativeReturnPathはvalueを受け取り、returnに書いた結果を呼び出し元へ渡す。
function safeRelativeReturnPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) return "/";

  let url: URL;
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    url = new URL(value, "https://app.local");
  } catch {
    return "/";
  }
  if (url.origin !== "https://app.local") return "/";
  // 「isReservedAuthPath(url.pathname)」の場合は、ここで結果を返して後続の処理に進まない。
  if (isReservedAuthPath(url.pathname)) return "/";

  return `${url.pathname}${url.search}${url.hash}`;
}

// isReservedAuthPathはpathnameを受け取り、returnに書いた結果を呼び出し元へ渡す。
function isReservedAuthPath(pathname: string): boolean {
  return (
    pathname === SIGN_IN_PATH ||
    pathname === SIGN_OUT_PATH ||
    pathname === CALLBACK_PATH
  );
}
