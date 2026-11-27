// メールまたはChatGPTのログイン状態を確認し、必要ならログイン画面へ案内する。
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getEmailUser } from "@/lib/email-auth";
import { emailLoginReturnTo } from "@/lib/email-login-navigation";
import {
  chatGPTSignInPath,
  parseChatGPTUserHeaders,
  type ChatGPTUser,
} from "@/lib/chatgpt-identity";

export {
  chatGPTSignInPath,
  chatGPTSignOutPath,
  parseChatGPTUserHeaders,
} from "@/lib/chatgpt-identity";
export type { ChatGPTUser } from "@/lib/chatgpt-identity";

export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  // メールログインが見つかった場合は、その利用者を先に返す。
  const emailUser = await getEmailUser(new Headers(await headers()));
  // 「emailUser」の場合は、ここで結果を返して後続の処理に進まない。
  if (emailUser) return emailUser;
  return parseChatGPTUserHeaders(await headers());
}

// 利用者を返す。ログインしていない場合は、元の画面へ戻るための情報を付けてログイン画面へ案内する。
export async function requireChatGPTUser(
  returnTo: string,
): Promise<ChatGPTUser> {
  // ログイン済みの利用者を調べる。得られた値をuserに入れる。
  const user = await getChatGPTUser();
  // 「user」の場合は、ここで結果を返して後続の処理に進まない。
  if (user) return user;

  // ログイン後に元の画面へ戻れるよう、安全な戻り先をURLに付ける。
  redirect(`/login?returnTo=${encodeURIComponent(emailLoginReturnTo(returnTo))}`);
}
