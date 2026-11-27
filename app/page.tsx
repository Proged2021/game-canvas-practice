// ログイン状態に応じて、ログイン案内またはワークスペース一覧を表示するファイルです。

import type { Metadata } from "next";
import {
  chatGPTSignInPath,
  chatGPTSignOutPath,
  getChatGPTUser,
} from "@/app/chatgpt-auth";
import { DashboardClient } from "@/components/dashboard-client";
import { LoginLanding } from "@/components/login-landing";
import { principalForUser } from "@/lib/account-principal";
import { listWorkspaces } from "@/lib/db";
import { PUBLIC_GOOGLE_SITE_VERIFICATION, PUBLIC_SITE_DESCRIPTION, PUBLIC_SITE_ORIGIN, PUBLIC_SITE_TITLE } from "@/lib/public-discovery";

export const metadata: Metadata = {
  title: PUBLIC_SITE_TITLE,
  description: PUBLIC_SITE_DESCRIPTION,
  alternates: { canonical: `${PUBLIC_SITE_ORIGIN}/` },
  robots: { index: true, follow: true },
  verification: { google: PUBLIC_GOOGLE_SITE_VERIFICATION },
};

export const dynamic = "force-dynamic";
// Homeの中で行うこと。
// ・ログイン済みの利用者を調べる。
// ・表示する画面の構造を組み立てる。
// ・利用者を権限判定に使うアカウント情報へ変換する。
export default async function Home() {
  // ログイン済みの利用者を調べる。得られた値をuserに入れる。
  const user = await getChatGPTUser();
  // 「!user」の場合は、ここで結果を返して後続の処理に進まない。
  if (!user)
    return <LoginLanding signInPath={chatGPTSignInPath("/")} />;
  // 利用者を権限判定に使うアカウント情報へ変換する。得られた値をprincipalに入れる。
  const principal = await principalForUser(user);
  const initialWorkspaces = await listWorkspaces(principal.accountKey);
  // ログイン方法でログアウト先を選び、ワークスペース一覧と一緒に画面へ渡す。
  return (
    <DashboardClient
      signOutPath={user.provider === "email" ? "/api/email-auth/sign-out" : chatGPTSignOutPath("/")}
      initialWorkspaces={initialWorkspaces}
    />
  );
}
