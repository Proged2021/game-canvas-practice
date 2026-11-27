# game-canvas.app

機能ごとの編集場所は [機能別ファイル案内](docs/FEATURES.md) にまとめています。
サイト内のお知らせの本文・日付は `lib/dashboard/announcement.ts` を編集します。

## 開発用スターターの説明

A clean full-stack starter running on
[vinext](https://github.com/cloudflare/vinext), with optional Cloudflare D1 and
Drizzle support.

## Prerequisites

- Node.js `>=22.13.0`
- Linux with `flock`, `curl`, and GNU `timeout`

## Sites Lifecycle

The Sites lifecycle CLI runs the locked dependency install before returning this checkout. Edit the source under `app/`, then checkpoint when a coherent milestone is ready to inspect or share. The remote Sites builder runs `npm run build` against the pushed commit. Do not repeat install or build as a normal pre-checkpoint step.

This starter does not use `wrangler.jsonc`.

`install:ci` is intentionally a single, non-retrying `npm ci`. It refuses a concurrent install for the same project, consumes a matching image-seeded npm cache with `--prefer-offline` while retaining registry fallback for a missing cache object, otherwise downloads and verifies the complete vinext tarball recorded in `package-lock.json`, limits npm to one socket, and terminates a stalled install. `build` applies a short timeout. These helpers target Linux and use GNU `timeout`; they are not native macOS scripts.

Scripts that need writable project-scoped home, npm, XDG, and temporary paths use `scripts/sites-env.sh`. The `dev` and `start` scripts honor the caller's runtime environment and keep Wrangler logs inside the checkout. The generated `.sites-runtime/` directory is disposable and ignored by Git.

## Included Shape

- edit site code under `app/`
- `app/chatgpt-auth.ts` provides optional dispatch-owned ChatGPT sign-in helpers
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/index.ts` reads the D1 binding from the Cloudflare Worker environment
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

OpenAI workspace sites can read the current user's email from
`oai-authenticated-user-email`.

SIWC-authenticated workspace sites may also receive
`oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty
`name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by
`oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs
optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI. It accepts verified email
  sessions as well as the existing ChatGPT identity headers.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send
  anonymous visitors to the login-method selection page.
- In a Server Component, start sign-in with
  `<a href={chatGPTSignInPath(returnTo)} target="_top">`. The auth helper
  module is server-only; do not import it into a Client Component.
- Do not use `fetch`, XHR, a client-side router, or a framework link that can
  prefetch the sign-in route. SIWC must start as a top-level navigation.
- Never request the AuthAPI authorization endpoint directly. The dispatch-owned
  `/signin-with-chatgpt` route must start the SIWC flow.
- Use `chatGPTSignOutPath(returnTo)` for browser sign-out links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in
  or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because
  they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the
OAuth cookies, and identity header injection. Do not implement app routes for
those reserved paths. Routes that do not import and call the helper remain
anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the
Sites hosting platform's access policy controls for workspace-wide restrictions,
or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write
actions tied to the current ChatGPT user. Leave public content anonymous.

## Diagnostic Commands

- `npm run install:ci`: perform the one bounded lockfile install
- `npm run dev`: start the Vite/Vinext development server
- `npm run build`: build the deployable Sites artifact
- `npm run start`: start the built Vinext application
- `npm test`: build and verify the rendered development-preview metadata
- `npm run db:generate`: generate Drizzle migrations after schema changes

Use build commands for targeted diagnosis after a remote failure, not as part of the normal checkpoint path.

The timeout defaults can be overridden for a controlled canary with `SITES_INSTALL_TIMEOUT`, `SITES_INSTALL_KILL_AFTER`, `SITES_BUILD_TIMEOUT`, and `SITES_BUILD_KILL_AFTER`. A timeout fails the command; the helpers never retry an unchanged install or build.

## メール・パスワードログインの設定

`/login` で登録・ログイン・確認メールの再送・パスワード再設定ができます。
`@proton.me` を含むメールアドレスに対応します。Game Canvas専用のパスワードを
12〜128文字で設定してください。Protonのパスワードを入力する必要はありません。
設定がそろうまではフォームを無効にして「準備中」と表示し、ChatGPTログインを案内します。

### Resendで確認メールを送れるようにする

1. [Resend](https://resend.com/) に自分のアカウントを作ります。
2. Resendの **Domains** に、自分でDNSを管理できる送信専用サブドメインを追加します。
   例は `auth.game-canvas.app` です。このドメインを管理できる場合にのみ使用してください。
3. ドメインのDNS管理画面に、Resendが実際に表示した送信用のDNSレコードを追加し、
   Resendの確認で **Verified** になるまで待ちます。レコードの値は例から推測せず、
   管理画面の値を使います。既存のWebサイト用レコードや受信用MXは上書きしません。
   ドメインを持っていない場合は、先に自分で管理できるドメインが必要です。
4. Resendの **API Keys** でGame Canvas用のキーを作ります。
   権限を **Sending access**、対象を確認済みの送信ドメインに限定します。
5. Game CanvasのSites本番環境変数に、次を登録します。APIキーはSecretとして保存し、
   GitHubやこの説明書、公開チャット、クライアント用環境変数には入れません。

| 環境変数 | 設定内容 |
| --- | --- |
| `EMAIL_AUTH_SECRET` | サーバー専用の十分に長いランダムな認証用秘密値。設定済みの値は継続使用する |
| `RESEND_API_KEY` | Resendで発行した送信専用APIキー。Secretとして保存する |
| `EMAIL_FROM` | 確認済みドメインの送信元。例: `Game Canvas <noreply@auth.game-canvas.app>` |

6. 環境変数を変更した後、保存済みの最新版を再デプロイして反映します。
7. `/login` で自分の `@proton.me` のアドレスを登録し、受信箱または迷惑メールに届いた
   確認リンクを開いてからログインします。続けてログアウトとパスワード再設定も確認します。

送信元に `@proton.me` を設定する必要はありません。Protonは確認メールの受信先です。
メール配信の実確認には、Resendの有効な設定と本人の受信箱での確認が必要です。
この実装の自動テストは架空のメールと送信処理を使用し、実際のメールを送信しません。

### アカウントと既存データ

ChatGPTログインは引き続き利用できます。メール登録のアカウントは別のアカウントです。
同じメールアドレスでも、既存の所有権やワークスペースを自動では引き継ぎません。
既存のワークスペースには、所有者から招待を受けて参加します。
パスワードはBetter Authでハッシュ化し、メール確認が済むまでログインできません。
確認リンクは1時間、パスワード再設定リンクは30分で失効します。
パスワードの再設定後は既存のメールログインセッションを無効にします。

### 関係するコード

- `lib/email-auth-core.ts`: パスワード・メール確認・セッション・回数制限の設定。
- `lib/email-auth.ts`: 本番D1との接続と、確認済み利用者の取得。
- `lib/email-auth-handler.ts`: APIのOrigin・CSRF・本文サイズの検査。
- `lib/email-delivery.ts`: サーバーからResendへのHTTPS送信。
- `components/email-login-form.tsx`: 登録とログインの画面。
- `components/email-password-reset.tsx`: パスワード再設定の画面。
- `drizzle/0018_email_password_auth.sql`: 認証用テーブルを追加するマイグレーション。
- `tests/email-password-auth.test.ts`: メール確認・ログイン・再設定・D1接続の検証。

参考: [Resendのドメイン確認](https://resend.com/docs/dashboard/domains/introduction)、
[APIキー管理](https://resend.com/docs/dashboard/api-keys/introduction)。

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
