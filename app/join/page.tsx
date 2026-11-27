// 招待からワークスペースへの参加を申請する画面の入口を作るファイルです。

import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { principalForUser } from "@/lib/account-principal";
import { JoinClient } from "@/components/join-client";

export const dynamic = "force-dynamic";

// ログインとアカウントの準備を済ませ、参加申請の画面を表示する。
export default async function JoinPage() {
  // ログインを確認し、利用者情報をidentityに入れる。
  const identity = await requireChatGPTUser("/join");
  // アプリ内のアカウント情報が使えるように準備する。
  await principalForUser(identity);
  // アカウントの準備が終わったら、参加申請画面を表示する。
  return <JoinClient />;
}
