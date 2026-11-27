# Game Canvasのソースを読む

各ファイルの先頭で何を担当するか確認し、関数や型の前にある説明から中のコードへ進みます。
まず画面の入口と表示を追い、操作でAPIを呼ぶ箇所、権限の確認、DBの保存の順につなげて読むと流れをつかみやすくなります。

1. トップページからダッシュボードやログイン画面へ進みます。 [トップページ](../app/page.tsx)
2. 認証の手続きがどのAPIに渡るか読みます。 [メールログインフォーム](../components/email-login-form.tsx)
3. 画面の操作と、結果が更新される場所を読みます。 [ワークスペース一覧](../components/dashboard/use-workspaces.ts)
4. テストの入力と期待する結果を読み、動作を自分の言葉で説明します。 [認証のテスト](../tests/email-password-auth.test.ts)

下の一覧は、学習用一覧自身を除く、Gitで管理するアプリのファイルを対象にしています。コメントを書けない形式、適用済みのSQL、同梱ライブラリも、どこで使うかをここで確認できます。

## プロジェクト直下

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [.gitignore](../.gitignore) | Gitで管理しない生成物・依存物・ローカル設定のパターンを定義するファイルです。 | 文書・公開用設定 |
| [.npmrc](../.npmrc) | npmのインストール動作に関する設定を指定するファイルです。 | 文書・公開用設定 |
| [README.md](../README.md) | プロジェクト全体の入口と、開発用環境・認証・コマンドの説明をまとめるファイルです。 | 文書・公開用設定 |
| [cloudflare-env.d.ts](../cloudflare-env.d.ts) | Cloudflareで提供されるDBや画像処理、環境設定の型を宣言するファイルです。 | ソース内の説明コメント |
| [components.json](../components.json) | UI部品を追加するときの形式・参照先・別名を指定するファイルです。 | 設定・素材 |
| [drizzle.config.ts](../drizzle.config.ts) | DB構造から移行ファイルを生成するときの入力と出力先を指定するファイルです。 | ソース内の説明コメント |
| [eslint.config.mjs](../eslint.config.mjs) | コードを確認するESLintのルールと、対象外にする範囲を定義するファイルです。 | ソース内の説明コメント |
| [next.config.ts](../next.config.ts) | Next互換の設定を外部へ渡す入口を用意するファイルです。 | ソース内の説明コメント |
| [package-lock.json](../package-lock.json) | 依存ライブラリの具体的な版・取得先・整合性情報を記録するファイルです。 | 設定・素材 |
| [package.json](../package.json) | 使うライブラリと、開発・ビルド・テストなどのコマンドを定義するファイルです。 | 設定・素材 |
| [postcss.config.mjs](../postcss.config.mjs) | CSSを処理するときに使うPostCSSのプラグインを指定するファイルです。 | ソース内の説明コメント |
| [raw-assets.d.ts](../raw-assets.d.ts) | ?raw付きのファイル読み込みを、文字列として扱う型を宣言するファイルです。 | ソース内の説明コメント |
| [tsconfig.json](../tsconfig.json) | TypeScriptがコードを確認するときの条件と、読み込み先の別名を指定するファイルです。 | 設定・素材 |
| [vite.config.ts](../vite.config.ts) | 開発・ビルド時に使うVite、Vinext、Cloudflareの設定をまとめるファイルです。 | ソース内の説明コメント |

## .openai

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [.openai/hosting.json](../.openai/hosting.json) | ホスティングで使うプロジェクトと、D1・R2の結び付けを宣言するファイルです。 | 設定・素材 |

## app

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [app/api/confluence/callback/route.ts](../app/api/confluence/callback/route.ts) | Confluence認証からの戻りを検証し、接続情報を保存するファイルです。 | ソース内の説明コメント |
| [app/api/email-auth/\[...all\]/route.ts](../app/api/email-auth/%5B...all%5D/route.ts) | 登録・確認・ログインなど、メール認証のAPIへの入口になる。 | ソース内の説明コメント |
| [app/api/join-requests/route.ts](../app/api/join-requests/route.ts) | 招待トークンを確認して、利用者の参加申請を作成するファイルです。 | ソース内の説明コメント |
| [app/api/lllm-connector/route.ts](../app/api/lllm-connector/route.ts) | PCのコネクターから、AI中継ジョブの受領・断片取得・結果登録を受け付けるファイルです。 | ソース内の説明コメント |
| [app/api/runtime/route.ts](../app/api/runtime/route.ts) | 動作しているアプリの版情報を返すファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/images/import/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/images/import/route.ts) | 画像取り込みに使える接続と場面を返し、画像だけの取り込みを実行するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/pages/\[pageId\]/attachments/\[attachmentId\]/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/pages/%5BpageId%5D/attachments/%5BattachmentId%5D/route.ts) | ワークスペースのConfluence添付画像を、権限確認付きで取得して返すファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/scenes/\[sceneId\]/images/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/scenes/%5BsceneId%5D/images/route.ts) | 場面の画像位置へ、手動で選んだ画像をまとめて保存するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/scenes/\[sceneId\]/images/uploads/\[uploadId\]/chunks/\[chunkIndex\]/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/scenes/%5BsceneId%5D/images/uploads/%5BuploadId%5D/chunks/%5BchunkIndex%5D/route.ts) | 分割した画像のうち、指定番号の断片を受け取って保存するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/scenes/\[sceneId\]/images/uploads/\[uploadId\]/complete/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/scenes/%5BsceneId%5D/images/uploads/%5BuploadId%5D/complete/route.ts) | 送信済みの画像断片を結合・検証し、場面の保存画像として確定するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/scenes/\[sceneId\]/images/uploads/\[uploadId\]/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/scenes/%5BsceneId%5D/images/uploads/%5BuploadId%5D/route.ts) | 現在の利用者が開始した、画像の一時アップロードを取り消すファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/scenes/\[sceneId\]/images/uploads/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/scenes/%5BsceneId%5D/images/uploads/route.ts) | 画像を分割送信するためのアップロードセッションを開始するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/scenes/\[sceneId\]/local/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/scenes/%5BsceneId%5D/local/route.ts) | Confluence由来の本文に対する手元の編集を保存し、必要に応じてリセットするファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/scenes/\[sceneId\]/pages/\[pageId\]/attachments/\[attachmentId\]/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/scenes/%5BsceneId%5D/pages/%5BpageId%5D/attachments/%5BattachmentId%5D/route.ts) | 特定の場面に対応するConfluence添付画像を取得して返すファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/scenes/\[sceneId\]/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/scenes/%5BsceneId%5D/route.ts) | 場面のConfluence本文・画像位置を返し、場面とConfluenceの関連解除を扱うファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/start/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/start/route.ts) | Confluenceへの認証を開始し、戻ってきた要求を照合する情報を保存するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/status/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/status/route.ts) | Confluenceの接続状態を、画面に返してよい情報だけにして応答するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/confluence/sync/route.ts](../app/api/workspaces/%5Bslug%5D/confluence/sync/route.ts) | Confluence本文と画像の同期、および取得能力の診断を扱うファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/copy/route.ts](../app/api/workspaces/%5Bslug%5D/copy/route.ts) | 所有するワークスペースを、新しい名前や識別名で複製するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/extensions/lllm/launch/route.ts](../app/api/workspaces/%5Bslug%5D/extensions/lllm/launch/route.ts) | AI STUDIOを開くための、一度だけ使う起動許可を発行するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/extensions/lllm/provision/route.ts](../app/api/workspaces/%5Bslug%5D/extensions/lllm/provision/route.ts) | AI STUDIOの提供関係を、所有者による明示的な操作で準備するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/extensions/lllm/route.ts](../app/api/workspaces/%5Bslug%5D/extensions/lllm/route.ts) | ブラウザー側のAI STUDIOから、中継ジョブの作成・送信・結果取得を受け付けるファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/extensions/route.ts](../app/api/workspaces/%5Bslug%5D/extensions/route.ts) | ワークスペースの拡張機能一覧と、追加・有効化・停止・削除などの操作を扱うファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/members/\[memberId\]/route.ts](../app/api/workspaces/%5Bslug%5D/members/%5BmemberId%5D/route.ts) | 所有者による、特定の参加者の権限変更と参加解除を扱うファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/members/route.ts](../app/api/workspaces/%5Bslug%5D/members/route.ts) | 参加者一覧・招待発行・招待取消・参加申請の承認と拒否を扱うファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/profile/route.ts](../app/api/workspaces/%5Bslug%5D/profile/route.ts) | 現在の利用者の、ワークスペース内の表示名を変更するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/route.ts](../app/api/workspaces/%5Bslug%5D/route.ts) | 指定したワークスペースの情報を返し、所有者からの削除要求を扱うファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/scenes/\[sceneId\]/confluence/assets/\[assetKey\]/route.ts](../app/api/workspaces/%5Bslug%5D/scenes/%5BsceneId%5D/confluence/assets/%5BassetKey%5D/route.ts) | 場面に保存した画像データを、参加権限を確認して配信するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/scenes/\[sceneId\]/restore/route.ts](../app/api/workspaces/%5Bslug%5D/scenes/%5BsceneId%5D/restore/route.ts) | 期限内の削除済み場面を復元し、必要なら周囲の並び順を調整するファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/\[slug\]/scenes/route.ts](../app/api/workspaces/%5Bslug%5D/scenes/route.ts) | 場面の作成・本文保存・並べ替え・復元可能な削除を受け付けるファイルです。 | ソース内の説明コメント |
| [app/api/workspaces/route.ts](../app/api/workspaces/route.ts) | 参加中のワークスペース一覧を返し、新しいワークスペースを作成するファイルです。 | ソース内の説明コメント |
| [app/apps/lllm/\[slug\]/route.ts](../app/apps/lllm/%5Bslug%5D/route.ts) | 起動許可を確認し、AI STUDIOのHTML画面を返すファイルです。 | ソース内の説明コメント |
| [app/chatgpt-auth.ts](../app/chatgpt-auth.ts) | メールまたはChatGPTでログインした利用者を調べ、未ログインならログイン画面へ案内する。 | ソース内の説明コメント |
| [app/error.tsx](../app/error.tsx) | 画面の処理で失敗したときに、エラー案内と再試行の入口を表示するファイルです。 | ソース内の説明コメント |
| [app/globals.css](../app/globals.css) | サイト全体と各画面の色・余白・配置などの見た目を定義するファイルです。 | ソース内の説明コメント |
| [app/join/page.tsx](../app/join/page.tsx) | 招待からワークスペースへの参加を申請する画面の入口を作るファイルです。 | ソース内の説明コメント |
| [app/layout.tsx](../app/layout.tsx) | 各ページに共通するHTMLの外枠と、サイト名などの基本情報を用意するファイルです。 | ソース内の説明コメント |
| [app/lllm-assets/\[asset\]/route.ts](../app/lllm-assets/%5Basset%5D/route.ts) | AI STUDIOのスクリプトやスタイルを、専用の応答設定で配信するファイルです。 | ソース内の説明コメント |
| [app/login/page.tsx](../app/login/page.tsx) | URLから確認結果や移動先を読み、メールログインのフォームに渡す。 | ソース内の説明コメント |
| [app/not-found.tsx](../app/not-found.tsx) | ページが見つからないときの案内を表示するファイルです。 | ソース内の説明コメント |
| [app/page.tsx](../app/page.tsx) | ログイン状態に応じて、ログイン案内またはワークスペース一覧を表示するファイルです。 | ソース内の説明コメント |
| [app/reset-password/page.tsx](../app/reset-password/page.tsx) | メールの再設定リンクから開く、パスワード再設定画面の入口になる。 | ソース内の説明コメント |
| [app/robots.txt/route.ts](../app/robots.txt/route.ts) | 検索エンジンへ、巡回してよい場所などの案内を返すファイルです。 | ソース内の説明コメント |
| [app/sitemap.xml/route.ts](../app/sitemap.xml/route.ts) | 検索エンジンへ、公開ページの一覧をXMLで返すファイルです。 | ソース内の説明コメント |
| [app/w/\[slug\]/extensions/custom/\[extensionId\]/open/route.ts](../app/w/%5Bslug%5D/extensions/custom/%5BextensionId%5D/open/route.ts) | 登録した自作拡張を開く前に、参加権限と利用状態・URLを確認するファイルです。 | ソース内の説明コメント |
| [app/w/\[slug\]/extensions/page.tsx](../app/w/%5Bslug%5D/extensions/page.tsx) | 指定したワークスペースの拡張機能管理画面を開くファイルです。 | ソース内の説明コメント |
| [app/w/\[slug\]/page.tsx](../app/w/%5Bslug%5D/page.tsx) | URLで指定されたワークスペースの編集画面を開くファイルです。 | ソース内の説明コメント |

## build

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [build/sites-vite-plugin.ts](../build/sites-vite-plugin.ts) | ビルド完了後に、配布物へホスティング設定とDB移行ファイルをまとめるファイルです。 | ソース内の説明コメント |

## components

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [components/dashboard-client.tsx](../components/dashboard-client.tsx) | ダッシュボードの表示部品と、一覧・検索・作成・削除の操作を組み合わせるファイルです。 | ソース内の説明コメント |
| [components/dashboard/dashboard-announcement.tsx](../components/dashboard/dashboard-announcement.tsx) | お知らせの日付・タイトル・本文を画面に表示するファイルです。 | ソース内の説明コメント |
| [components/dashboard/dashboard-header.tsx](../components/dashboard/dashboard-header.tsx) | ダッシュボードの見出し部分と、作成・ログアウトの入口を表示するファイルです。 | ソース内の説明コメント |
| [components/dashboard/dashboard-introduction.tsx](../components/dashboard/dashboard-introduction.tsx) | 利用案内を表示し、詳しい説明を開閉できるようにするファイルです。 | ソース内の説明コメント |
| [components/dashboard/use-workspace-deletion.ts](../components/dashboard/use-workspace-deletion.ts) | ワークスペース削除の確認・送信・完了後の表示を管理するファイルです。 | ソース内の説明コメント |
| [components/dashboard/use-workspace-editor.ts](../components/dashboard/use-workspace-editor.ts) | ワークスペースの作成と複製の入力・送信・結果を管理するファイルです。 | ソース内の説明コメント |
| [components/dashboard/use-workspace-search.ts](../components/dashboard/use-workspace-search.ts) | 検索語・表示順・絞り込んだ一覧を管理するファイルです。 | ソース内の説明コメント |
| [components/dashboard/use-workspaces.ts](../components/dashboard/use-workspaces.ts) | ワークスペース一覧の取得・再読み込みと、表示中の一覧の更新を管理するファイルです。 | ソース内の説明コメント |
| [components/dashboard/workspace-delete-dialog.tsx](../components/dashboard/workspace-delete-dialog.tsx) | 削除対象の名前を確認してから削除できる画面を表示するファイルです。 | ソース内の説明コメント |
| [components/dashboard/workspace-editor-dialog.tsx](../components/dashboard/workspace-editor-dialog.tsx) | 作成または複製に必要な入力欄と確認ボタンを表示するファイルです。 | ソース内の説明コメント |
| [components/dashboard/workspace-filters.tsx](../components/dashboard/workspace-filters.tsx) | 検索欄・並べ替え・件数・検索クリアを表示するファイルです。 | ソース内の説明コメント |
| [components/dashboard/workspace-list.tsx](../components/dashboard/workspace-list.tsx) | ワークスペースのカードと、読み込み・失敗・空の一覧の案内を表示するファイルです。 | ソース内の説明コメント |
| [components/email-login-form.tsx](../components/email-login-form.tsx) | メールでのログイン・登録・再設定メールの送信・確認メールの再送を担当する。 | ソース内の説明コメント |
| [components/email-password-reset.tsx](../components/email-password-reset.tsx) | 再設定用の一時トークンと、新しいパスワードをAPIに渡す。 | ソース内の説明コメント |
| [components/email-sign-out.tsx](../components/email-sign-out.tsx) | メールまたはChatGPTでログインした利用者のログアウト操作を表示する。 | ソース内の説明コメント |
| [components/extensions/display.ts](../components/extensions/display.ts) | 拡張機能の表示名・分類・検索条件・起動先を整えるファイルです。 | ソース内の説明コメント |
| [components/extensions/extension-action-dialog.tsx](../components/extensions/extension-action-dialog.tsx) | 拡張機能の停止や削除などを実行する前に確認を表示するファイルです。 | ソース内の説明コメント |
| [components/extensions/extension-card.tsx](../components/extensions/extension-card.tsx) | 拡張機能1件の説明と、利用状態に応じた操作ボタンを表示するファイルです。 | ソース内の説明コメント |
| [components/extensions/extension-form-dialog.tsx](../components/extensions/extension-form-dialog.tsx) | 自作拡張の名前・URLなどを登録または変更するフォームを表示するファイルです。 | ソース内の説明コメント |
| [components/extensions/extension-list.tsx](../components/extensions/extension-list.tsx) | 拡張機能を検索・分類して一覧表示するファイルです。 | ソース内の説明コメント |
| [components/extensions/extension-panel.tsx](../components/extensions/extension-panel.tsx) | 拡張機能管理の見出し・分類・一覧をまとめて表示するファイルです。 | ソース内の説明コメント |
| [components/extensions/extension-settings-dialog.tsx](../components/extensions/extension-settings-dialog.tsx) | 選んだ拡張機能の設定と利用状態を表示するファイルです。 | ソース内の説明コメント |
| [components/extensions/types.ts](../components/extensions/types.ts) | 拡張機能・一覧の分類・操作・登録フォームで使うデータの形を定義するファイルです。 | ソース内の説明コメント |
| [components/extensions/use-workspace-extensions.ts](../components/extensions/use-workspace-extensions.ts) | 拡張機能の一覧取得・登録・設定変更・起動操作の状態を管理するファイルです。 | ソース内の説明コメント |
| [components/join-client.tsx](../components/join-client.tsx) | 招待URLを読み取り、ワークスペースへの参加申請を送るファイルです。 | ソース内の説明コメント |
| [components/login-landing.tsx](../components/login-landing.tsx) | ログイン前のトップページに、メールとChatGPTのログイン入口を表示する。 | ソース内の説明コメント |
| [components/markdown-view.tsx](../components/markdown-view.tsx) | Markdownの本文を、リンク・画像・数式・図を含む表示に変換するファイルです。 | ソース内の説明コメント |
| [components/ui/accordion.tsx](../components/ui/accordion.tsx) | 複数の説明項目を開閉するアコーディオンに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/alert-dialog.tsx](../components/ui/alert-dialog.tsx) | 確認してから操作を決めるダイアログに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/alert.tsx](../components/ui/alert.tsx) | 処理結果や注意点のメッセージに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/aspect-ratio.tsx](../components/ui/aspect-ratio.tsx) | 内容の縦横比を保つ枠に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/attachment.tsx](../components/ui/attachment.tsx) | 添付ファイルの表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/avatar.tsx](../components/ui/avatar.tsx) | 利用者などの画像や代わりの表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/badge.tsx](../components/ui/badge.tsx) | 短い状態ラベルに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/breadcrumb.tsx](../components/ui/breadcrumb.tsx) | 現在位置までの階層リンクに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/bubble.tsx](../components/ui/bubble.tsx) | 会話などの吹き出しに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/button-group.tsx](../components/ui/button-group.tsx) | 関連するボタンのまとまりに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/button.tsx](../components/ui/button.tsx) | ボタンに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/calendar.tsx](../components/ui/calendar.tsx) | 日付を選ぶカレンダーに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/card.tsx](../components/ui/card.tsx) | 情報をまとめるカードに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/carousel.tsx](../components/ui/carousel.tsx) | 内容を横送りする表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/chart.tsx](../components/ui/chart.tsx) | データのグラフと説明に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/checkbox.tsx](../components/ui/checkbox.tsx) | 項目を選択するチェックボックスに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/collapsible.tsx](../components/ui/collapsible.tsx) | 1つの領域を開閉する表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/combobox.tsx](../components/ui/combobox.tsx) | 入力と候補選択を組み合わせた欄に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/command.tsx](../components/ui/command.tsx) | 検索して項目を選ぶコマンド一覧に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/context-menu.tsx](../components/ui/context-menu.tsx) | 右クリックなどで開くメニューに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/dialog.tsx](../components/ui/dialog.tsx) | 画面の上に重ねて開くダイアログに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/direction.tsx](../components/ui/direction.tsx) | 文字や部品の左右方向の指定に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/drawer.tsx](../components/ui/drawer.tsx) | 画面の端から開く引き出しに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/dropdown-menu.tsx](../components/ui/dropdown-menu.tsx) | ボタンなどから開くメニューに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/empty.tsx](../components/ui/empty.tsx) | 内容が空のときの案内に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/field.tsx](../components/ui/field.tsx) | 入力欄・ラベル・説明・エラーのまとまりに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/form.tsx](../components/ui/form.tsx) | 入力フォームと入力検証の表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/hover-card.tsx](../components/ui/hover-card.tsx) | 対象へポインターを合わせたときの補足表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/input-group.tsx](../components/ui/input-group.tsx) | 入力欄と付属ボタンなどのまとまりに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/input-otp.tsx](../components/ui/input-otp.tsx) | 確認コードなどを桁ごとに入力する欄に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/input.tsx](../components/ui/input.tsx) | 1行の文字入力欄に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/item.tsx](../components/ui/item.tsx) | 一覧内の1項目に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/kbd.tsx](../components/ui/kbd.tsx) | キーボード操作を表す表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/label.tsx](../components/ui/label.tsx) | 入力欄などのラベルに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/marker.tsx](../components/ui/marker.tsx) | 文章などの目印を示す表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/menubar.tsx](../components/ui/menubar.tsx) | 複数のメニューを並べるバーに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/message-scroller.tsx](../components/ui/message-scroller.tsx) | メッセージのスクロール表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/message.tsx](../components/ui/message.tsx) | メッセージの表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/native-select.tsx](../components/ui/native-select.tsx) | ブラウザー標準の選択欄に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/navigation-menu.tsx](../components/ui/navigation-menu.tsx) | ページ移動用のメニューに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/pagination.tsx](../components/ui/pagination.tsx) | 複数ページを切り替える案内に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/popover.tsx](../components/ui/popover.tsx) | 対象の近くに開く小さな表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/progress.tsx](../components/ui/progress.tsx) | 処理の進捗表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/radio-group.tsx](../components/ui/radio-group.tsx) | 複数候補から1つを選ぶラジオボタンに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/resizable.tsx](../components/ui/resizable.tsx) | 区切りを動かして領域サイズを変える表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/scroll-area.tsx](../components/ui/scroll-area.tsx) | スクロールできる領域に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/select.tsx](../components/ui/select.tsx) | 候補を開いて選ぶ選択欄に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/separator.tsx](../components/ui/separator.tsx) | 領域を区切る線に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/sheet.tsx](../components/ui/sheet.tsx) | 画面の端に重ねて開くパネルに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/sidebar.tsx](../components/ui/sidebar.tsx) | 横に置く案内や操作の領域に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/skeleton.tsx](../components/ui/skeleton.tsx) | 読み込み中に内容の代わりに置く枠に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/slider.tsx](../components/ui/slider.tsx) | つまみで数値を選ぶ入力に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/sonner.tsx](../components/ui/sonner.tsx) | 短い通知を重ねて表示する入口に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/spinner.tsx](../components/ui/spinner.tsx) | 処理中を表す表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/switch.tsx](../components/ui/switch.tsx) | 設定をオン・オフに切り替える入力に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/table.tsx](../components/ui/table.tsx) | 行と列で情報を示す表に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/tabs.tsx](../components/ui/tabs.tsx) | タブで内容を切り替える表示に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/textarea.tsx](../components/ui/textarea.tsx) | 複数行の文字入力欄に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/toggle-group.tsx](../components/ui/toggle-group.tsx) | 切り替えボタンのまとまりに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/toggle.tsx](../components/ui/toggle.tsx) | 押された状態を切り替えるボタンに使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/ui/tooltip.tsx](../components/ui/tooltip.tsx) | 短い補足説明に使う共通部品を用意するファイルです。 | ソース内の説明コメント |
| [components/workspace-client.tsx](../components/workspace-client.tsx) | ワークスペースの操作管理と画面表示をつなぐ入口になるファイルです。 | ソース内の説明コメント |
| [components/workspace-extensions.css](../components/workspace-extensions.css) | 拡張機能管理画面の見た目を定義するファイルです。 | ソース内の説明コメント |
| [components/workspace-extensions.tsx](../components/workspace-extensions.tsx) | 拡張機能管理の画面と、登録・設定・操作確認のダイアログを組み合わせるファイルです。 | ソース内の説明コメント |
| [components/workspace-guide.css](../components/workspace-guide.css) | ワークスペースの使い方案内の見た目を定義するファイルです。 | ソース内の説明コメント |
| [components/workspace-guide.tsx](../components/workspace-guide.tsx) | ワークスペースの使い方を案内する画面を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace-member-manager.tsx](../components/workspace-member-manager.tsx) | 参加者一覧と、権限変更・参加解除の確認操作を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/confluence-connect-link.tsx](../components/workspace/confluence-connect-link.tsx) | Confluence接続を始めるリンクと、接続先情報の入力を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/confluence-image-import-panel.tsx](../components/workspace/confluence-image-import-panel.tsx) | Confluence画像の取得対象と、進捗・完了結果を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/confluence-image-import.ts](../components/workspace/confluence-image-import.ts) | Confluence画像の取得対象・進捗・結果を管理する操作を作るファイルです。 | ソース内の説明コメント |
| [components/workspace/confluence-settings-dialog.tsx](../components/workspace/confluence-settings-dialog.tsx) | Confluenceの接続・同期・画像取得に関する設定画面を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/confluence-status.ts](../components/workspace/confluence-status.ts) | Confluenceの接続状態を、日本語の表示文に対応付けるファイルです。 | ソース内の説明コメント |
| [components/workspace/confluence-sync-confirm-dialog.tsx](../components/workspace/confluence-sync-confirm-dialog.tsx) | Confluenceとの同期を進める前に確認画面を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/confluence-sync.ts](../components/workspace/confluence-sync.ts) | Confluence本文の読み込み・同期・接続解除などの操作を作るファイルです。 | ソース内の説明コメント |
| [components/workspace/local-story-conflict-dialog.tsx](../components/workspace/local-story-conflict-dialog.tsx) | ストーリー本文が競合したときに、比較・コピー・採用の選択肢を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/local-story-drafts.ts](../components/workspace/local-story-drafts.ts) | 手元で編集するストーリー本文の下書き・保存・競合解決を管理するファイルです。 | ソース内の説明コメント |
| [components/workspace/local-story-images.ts](../components/workspace/local-story-images.ts) | 手元のストーリー本文への画像挿入・リンクの調整を管理するファイルです。 | ソース内の説明コメント |
| [components/workspace/local-story-reset-dialog.tsx](../components/workspace/local-story-reset-dialog.tsx) | 手元のストーリー本文をリセットする前に確認を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/manual-image-panel.tsx](../components/workspace/manual-image-panel.tsx) | 画像を手動で追加するときの選択・割り当て・送信状態を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/manual-images.ts](../components/workspace/manual-images.ts) | 画像ファイルの選択・割り当て・分割送信を管理する操作を作るファイルです。 | ソース内の説明コメント |
| [components/workspace/scene-conflict-dialog.tsx](../components/workspace/scene-conflict-dialog.tsx) | 場面メモの保存が競合したとき、手元とサーバーの内容を確認するファイルです。 | ソース内の説明コメント |
| [components/workspace/scene-create-dialog.tsx](../components/workspace/scene-create-dialog.tsx) | 新しい場面のタイトルや参照先を入力する画面を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/scene-delete-dialog.tsx](../components/workspace/scene-delete-dialog.tsx) | 場面を削除する前に対象と注意内容を確認するファイルです。 | ソース内の説明コメント |
| [components/workspace/scene-editor.tsx](../components/workspace/scene-editor.tsx) | 選択中の場面メモを編集し、Markdown表示と保存状態を示すファイルです。 | ソース内の説明コメント |
| [components/workspace/scene-list.tsx](../components/workspace/scene-list.tsx) | 場面の選択・検索・追加・並べ替え・復元の入口を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/scene-management.ts](../components/workspace/scene-management.ts) | 場面の追加・選択・並べ替え・削除・復元の操作を作るファイルです。 | ソース内の説明コメント |
| [components/workspace/story-pane.tsx](../components/workspace/story-pane.tsx) | Confluence由来のストーリー本文と、手元で編集する本文を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/types.ts](../components/workspace/types.ts) | 場面・Confluence接続・画像・ワークスペース情報の型を定義するファイルです。 | ソース内の説明コメント |
| [components/workspace/use-workspace-controller.ts](../components/workspace/use-workspace-controller.ts) | 場面編集・保存・画面切り替え・共有・Confluence連携をつなぐファイルです。 | ソース内の説明コメント |
| [components/workspace/use-workspace-state.ts](../components/workspace/use-workspace-state.ts) | 編集画面で共有する表示状態や、一時的に覚えておく値を用意するファイルです。 | ソース内の説明コメント |
| [components/workspace/view-model.ts](../components/workspace/view-model.ts) | 画面の部品が受け取る、状態と操作のまとまりの型を定義するファイルです。 | ソース内の説明コメント |
| [components/workspace/workspace-header.tsx](../components/workspace/workspace-header.tsx) | ワークスペース名・編集モード・プロフィール・共有などの入口を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/workspace-invitations-dialog.tsx](../components/workspace/workspace-invitations-dialog.tsx) | 招待リンク・参加申請・参加者管理の画面を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/workspace-profile-dialog.tsx](../components/workspace/workspace-profile-dialog.tsx) | ワークスペース内で使う自分の表示名を編集する画面を表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/workspace-screen.tsx](../components/workspace/workspace-screen.tsx) | ワークスペースの各領域と確認ダイアログを組み合わせて表示するファイルです。 | ソース内の説明コメント |
| [components/workspace/workspace-sharing.ts](../components/workspace/workspace-sharing.ts) | 表示名の保存・招待発行・申請の承認や拒否などの操作を作るファイルです。 | ソース内の説明コメント |

## db

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [db/email-auth-schema.ts](../db/email-auth-schema.ts) | メール認証の利用者・セッション・認証情報・確認情報・試行回数を保存する表を定義する。 | ソース内の説明コメント |
| [db/index.ts](../db/index.ts) | Cloudflare D1を、Drizzle経由で操作するための入口を用意するファイルです。 | ソース内の説明コメント |
| [db/schema.ts](../db/schema.ts) | ワークスペース・場面・参加者・画像などを保存するDBの構造を定義するファイルです。 | ソース内の説明コメント |

## docs

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [docs/FEATURES.md](../docs/FEATURES.md) | 機能から、画面と操作の実装ファイルを探せるようにするファイルです。 | 文書・公開用設定 |

## drizzle

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [drizzle/0000_woozy_kabuki.sql](../drizzle/0000_woozy_kabuki.sql) | ワークスペース・参加者・場面・Confluence接続・認証stateの最初の表を作るファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0001_aromatic_brother_voodoo.sql](../drizzle/0001_aromatic_brother_voodoo.sql) | 場面にConfluenceページのURLを保存する列を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0002_jittery_sumo.sql](../drizzle/0002_jittery_sumo.sql) | メールアドレスを対象にした従来の招待情報の表を作るファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0003_bright_stick.sql](../drizzle/0003_bright_stick.sql) | 同じワークスペースとメールに未処理の招待が重複しない条件を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0004_flowery_doctor_octopus.sql](../drizzle/0004_flowery_doctor_octopus.sql) | アカウント単位の参加情報・既存所有者の移行記録・トークン付き招待・参加申請の表を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0005_nifty_katie_power.sql](../drizzle/0005_nifty_katie_power.sql) | Confluence添付情報の表と、添付取得の権限を記録する列を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0006_parallel_talisman.sql](../drizzle/0006_parallel_talisman.sql) | Confluence本文と添付情報を場面ごとに保持する表を作り、既存データを移すファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0007_rainy_sebastian_shaw.sql](../drizzle/0007_rainy_sebastian_shaw.sql) | 外部認証のstateに、対象の場面を記録する列を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0008_medical_kingpin.sql](../drizzle/0008_medical_kingpin.sql) | Confluence画像本体・画像の断片・場面の画像世代を保存する構造を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0009_blushing_sunfire.sql](../drizzle/0009_blushing_sunfire.sql) | 手動画像の割り当てと世代を保存し、自動画像と区別する情報を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0010_motionless_vulture.sql](../drizzle/0010_motionless_vulture.sql) | 参加者の表示名と、場面の削除日時・復元期限・削除者を記録する列を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0011_clammy_mimic.sql](../drizzle/0011_clammy_mimic.sql) | 画像の分割アップロード用セッションと、送信途中の断片を保存する表を作るファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0012_slippery_lake.sql](../drizzle/0012_slippery_lake.sql) | Confluence由来の本文に対する、場面ごとの手元編集を保存する表を作るファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0013_abandoned_eddie_brock.sql](../drizzle/0013_abandoned_eddie_brock.sql) | 手元編集の本文をMarkdownでも保存する列を追加するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0014_workspace_lllm.sql](../drizzle/0014_workspace_lllm.sql) | 拡張機能の登録と、AI STUDIO中継のジョブ・暗号文の断片・稼働状態の表を作り、指定された既存ワークスペースを調整するファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0015_workspace_custom_extensions.sql](../drizzle/0015_workspace_custom_extensions.sql) | ワークスペースごとの自作拡張を保存する表と検索用の索引を作るファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0016_lllm_browser_authorizations.sql](../drizzle/0016_lllm_browser_authorizations.sql) | AI STUDIOの起動許可・利用セッションと、中継ジョブの対応を保存する表を作るファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0017_workspace_extension_providers.sql](../drizzle/0017_workspace_extension_providers.sql) | 拡張機能の提供元と利用先の対応を保存する表を作るファイルです。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/0018_email_password_auth.sql](../drizzle/0018_email_password_auth.sql) | メール認証用のテーブルとインデックスを既存のDBへ追加する。 | 適用済みの移行SQL。番号順に読む |
| [drizzle/meta/0000_snapshot.json](../drizzle/meta/0000_snapshot.json) | 0000段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0001_snapshot.json](../drizzle/meta/0001_snapshot.json) | 0001段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0002_snapshot.json](../drizzle/meta/0002_snapshot.json) | 0002段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0003_snapshot.json](../drizzle/meta/0003_snapshot.json) | 0003段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0004_snapshot.json](../drizzle/meta/0004_snapshot.json) | 0004段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0005_snapshot.json](../drizzle/meta/0005_snapshot.json) | 0005段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0006_snapshot.json](../drizzle/meta/0006_snapshot.json) | 0006段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0007_snapshot.json](../drizzle/meta/0007_snapshot.json) | 0007段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0008_snapshot.json](../drizzle/meta/0008_snapshot.json) | 0008段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0009_snapshot.json](../drizzle/meta/0009_snapshot.json) | 0009段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0010_snapshot.json](../drizzle/meta/0010_snapshot.json) | 0010段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0011_snapshot.json](../drizzle/meta/0011_snapshot.json) | 0011段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0012_snapshot.json](../drizzle/meta/0012_snapshot.json) | 0012段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0013_snapshot.json](../drizzle/meta/0013_snapshot.json) | 0013段階のDB構造を、移行生成用のスナップショットとして記録するファイルです。 | 移行の管理データ |
| [drizzle/meta/0018_snapshot.json](../drizzle/meta/0018_snapshot.json) | 0018適用後のDB構造を記録し、次の移行ファイルを生成するときの比較元にする。 | 移行の管理データ |
| [drizzle/meta/_journal.json](../drizzle/meta/_journal.json) | DB移行ファイルの順番と識別情報を記録するファイルです。 | 移行の管理データ |

## examples

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [examples/d1/app/api/notes/route.ts](../examples/d1/app/api/notes/route.ts) | D1に保存するノートのサンプルAPIを用意するファイルです。 | ソース内の説明コメント |
| [examples/d1/db/schema.ts](../examples/d1/db/schema.ts) | D1を使うサンプル機能のDB構造を定義するファイルです。 | ソース内の説明コメント |

## hooks

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [hooks/use-mobile.ts](../hooks/use-mobile.ts) | 画面幅がモバイル向けの条件に当てはまるかを管理するファイルです。 | ソース内の説明コメント |

## lib

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [lib/account-principal.ts](../lib/account-principal.ts) | ログイン情報を、アプリ内で使うアカウント識別情報へ変換するファイルです。 | ソース内の説明コメント |
| [lib/auth.ts](../lib/auth.ts) | APIを呼ぶ利用者を確認し、ワークスペースで必要な権限を持つか調べる。 | ソース内の説明コメント |
| [lib/chatgpt-identity.ts](../lib/chatgpt-identity.ts) | 認証ヘッダーの読み取りと、ログイン前後の移動先の検証を行うファイルです。 | ソース内の説明コメント |
| [lib/clipboard.ts](../lib/clipboard.ts) | 文字列をクリップボードへコピーし、通常の方法が使えない場合の代替処理も行うファイルです。 | ソース内の説明コメント |
| [lib/confluence-asset-bytes.ts](../lib/confluence-asset-bytes.ts) | 画像のバイト列を分割・結合し、保存済み画像のHTTP応答を作るファイルです。 | ソース内の説明コメント |
| [lib/confluence-assets.ts](../lib/confluence-assets.ts) | 場面に属する画像を、世代を区別して保存するための処理を用意するファイルです。 | ソース内の説明コメント |
| [lib/confluence-attachments.ts](../lib/confluence-attachments.ts) | Confluenceの添付ファイル情報を複数ページにわたって集めるファイルです。 | ソース内の説明コメント |
| [lib/confluence-diagnostics.ts](../lib/confluence-diagnostics.ts) | Confluenceの接続や画像取得に失敗した段階と、次に必要な操作を整理するファイルです。 | ソース内の説明コメント |
| [lib/confluence-html-to-markdown.ts](../lib/confluence-html-to-markdown.ts) | ConfluenceのHTML本文を、編集用のMarkdownへ変換するファイルです。 | ソース内の説明コメント |
| [lib/confluence-image-import-plan.ts](../lib/confluence-image-import-plan.ts) | 取得したConfluence画像を、本文中のどの画像位置へ対応付けるか計画するファイルです。 | ソース内の説明コメント |
| [lib/confluence-image-import.ts](../lib/confluence-image-import.ts) | Confluenceから場面用の画像を取り込み、保存と本文への反映を進めるファイルです。 | ソース内の説明コメント |
| [lib/confluence-image.ts](../lib/confluence-image.ts) | Confluence添付画像の取得先を検証し、画像の実データを読み込むファイルです。 | ソース内の説明コメント |
| [lib/confluence-local-edit.ts](../lib/confluence-local-edit.ts) | 手元で編集したConfluence由来のHTMLを、保存・表示できる形へ整えるファイルです。 | ソース内の説明コメント |
| [lib/confluence-manual-images.ts](../lib/confluence-manual-images.ts) | 本文中の画像位置を整理し、手動で渡された画像の形式や大きさを確認するファイルです。 | ソース内の説明コメント |
| [lib/confluence-safe.ts](../lib/confluence-safe.ts) | ConfluenceのURL・ページID・HTML・画像参照を解析し、安全に扱う形へ整えるファイルです。 | ソース内の説明コメント |
| [lib/confluence-snapshot.ts](../lib/confluence-snapshot.ts) | 本文で参照する画像を照合・取得し、保存するためのスナップショットを作るファイルです。 | ソース内の説明コメント |
| [lib/confluence-stored-image-slots.ts](../lib/confluence-stored-image-slots.ts) | 保存済み画像と本文の画像位置を対応付け、削除や編集後の参照を整えるファイルです。 | ソース内の説明コメント |
| [lib/confluence.ts](../lib/confluence.ts) | Confluenceの接続設定・アクセストークン・更新トークン・公開用状態を扱うファイルです。 | ソース内の説明コメント |
| [lib/creation-validation.ts](../lib/creation-validation.ts) | ワークスペースや場面を作るときの入力を整え、受け付けられるか調べるファイルです。 | ソース内の説明コメント |
| [lib/crypto.ts](../lib/crypto.ts) | 接続情報などの文字列を暗号化し、必要なときに復号するファイルです。 | ソース内の説明コメント |
| [lib/dashboard/announcement.ts](../lib/dashboard/announcement.ts) | お知らせの日付・見出し・本文のデータをまとめるファイルです。 | ソース内の説明コメント |
| [lib/dashboard/workspace-filters.ts](../lib/dashboard/workspace-filters.ts) | 検索語に合う一覧を作り、名前順が選ばれたら並べ替えるファイルです。 | ソース内の説明コメント |
| [lib/db.ts](../lib/db.ts) | DBへの入口と、一覧・参加情報・編集画面用データを読み込む処理を用意するファイルです。 | ソース内の説明コメント |
| [lib/display-name.ts](../lib/display-name.ts) | 表示名に使える文字や長さを確認するファイルです。 | ソース内の説明コメント |
| [lib/email-auth-core.ts](../lib/email-auth-core.ts) | Better Authにメール確認、パスワード、ログインの有効期間などの方針を渡す。 | ソース内の説明コメント |
| [lib/email-auth-handler.ts](../lib/email-auth-handler.ts) | メール認証APIのパス、送信元、本文の大きさを確認する。 | ソース内の説明コメント |
| [lib/email-auth.ts](../lib/email-auth.ts) | メール認証にD1とResendをつなぎ、確認済みのメール利用者を取り出す。 | ソース内の説明コメント |
| [lib/email-delivery.ts](../lib/email-delivery.ts) | 登録確認や再設定のメールを作り、サーバーからResendへ送る。 | ソース内の説明コメント |
| [lib/email-login-navigation.ts](../lib/email-login-navigation.ts) | ログイン後の戻り先を受け取り、Game Canvas内の画面に限定する。 | ソース内の説明コメント |
| [lib/http-response-security.ts](../lib/http-response-security.ts) | HTTP応答に付ける共通ヘッダーを整えるファイルです。 | ソース内の説明コメント |
| [lib/lllm-access-page.ts](../lib/lllm-access-page.ts) | AI STUDIOを利用できない理由と、戻り先を案内するHTMLを作るファイルです。 | ソース内の説明コメント |
| [lib/lllm-assets.ts](../lib/lllm-assets.ts) | AI STUDIOのJavaScriptとCSSを、文字列として名前ごとにまとめるファイルです。 | ソース内の説明コメント |
| [lib/lllm-browser-authorization.ts](../lib/lllm-browser-authorization.ts) | AI STUDIOを別タブで開く許可と、ブラウザーの利用セッションを管理するファイルです。 | ソース内の説明コメント |
| [lib/lllm-capacity.ts](../lib/lllm-capacity.ts) | 中継データが全体とアカウントごとの容量上限を超えない条件を作るファイルです。 | ソース内の説明コメント |
| [lib/lllm-html.ts](../lib/lllm-html.ts) | AI STUDIO画面のHTMLテンプレートを定義するファイルです。 | ソース内の説明コメント |
| [lib/lllm-page.ts](../lib/lllm-page.ts) | AI STUDIOのHTMLに、ワークスペース情報とセッション情報を埋め込むファイルです。 | ソース内の説明コメント |
| [lib/lllm-policy.ts](../lib/lllm-policy.ts) | AI STUDIO中継で使う上限・識別子の検証・応答の基本設定をまとめるファイルです。 | ソース内の説明コメント |
| [lib/lllm-provisioning.ts](../lib/lllm-provisioning.ts) | AI STUDIOの提供関係と、既存設定の移行が必要かを確認するファイルです。 | ソース内の説明コメント |
| [lib/lllm-relay.ts](../lib/lllm-relay.ts) | AI STUDIO中継へのアクセス・コネクター認証・期限切れデータの掃除を扱うファイルです。 | ソース内の説明コメント |
| [lib/lllm-workspaces.ts](../lib/lllm-workspaces.ts) | AI STUDIOを提供できるワークスペースと、利用者の参加条件を確認するファイルです。 | ソース内の説明コメント |
| [lib/local-image-links.ts](../lib/local-image-links.ts) | 本文内の画像参照を見つけ、挿入・削除・リンク先の書き換えを行うファイルです。 | ソース内の説明コメント |
| [lib/manual-image-upload.ts](../lib/manual-image-upload.ts) | 画像の分割アップロードを開始し、断片を保存して完成した画像を確定するファイルです。 | ソース内の説明コメント |
| [lib/markdown-plugins.ts](../lib/markdown-plugins.ts) | Markdown表示で使う改行・囲み説明・URLの扱いを整えるファイルです。 | ソース内の説明コメント |
| [lib/oauth-state.ts](../lib/oauth-state.ts) | 外部サービスの認証から戻った要求が、開始時の利用者や対象に対応するか確認するファイルです。 | ソース内の説明コメント |
| [lib/public-discovery.ts](../lib/public-discovery.ts) | 公開サイトの名前・説明・正規URLと、検索向けの応答をまとめるファイルです。 | ソース内の説明コメント |
| [lib/request-security.ts](../lib/request-security.ts) | 更新要求が同じサイトから、想定した形式で送られたかを確認するファイルです。 | ソース内の説明コメント |
| [lib/runtime-version.ts](../lib/runtime-version.ts) | 実行中コードの版を識別する文字列を定義するファイルです。 | ソース内の説明コメント |
| [lib/scene-deletion.ts](../lib/scene-deletion.ts) | 復元期限が過ぎた場面と関連データを掃除するファイルです。 | ソース内の説明コメント |
| [lib/scene-draft-saver.ts](../lib/scene-draft-saver.ts) | 場面メモの未保存内容・保存中処理・競合を追跡し、保存完了まで管理するファイルです。 | ソース内の説明コメント |
| [lib/scene-history.ts](../lib/scene-history.ts) | 場面編集の履歴をメモリに持ち、元に戻す・やり直す操作を支えるファイルです。 | ソース内の説明コメント |
| [lib/scene-order.ts](../lib/scene-order.ts) | 場面の並び順を安定させ、削除後に選ぶ場面を決めるファイルです。 | ソース内の説明コメント |
| [lib/scene-recovery-policy.ts](../lib/scene-recovery-policy.ts) | 削除した場面を復元できる期間と、その期限の計算をまとめるファイルです。 | ソース内の説明コメント |
| [lib/secure-invites.ts](../lib/secure-invites.ts) | 招待用のランダムな値・確認コード・保存用ハッシュを作るファイルです。 | ソース内の説明コメント |
| [lib/site-maintenance.ts](../lib/site-maintenance.ts) | 保守中に返す画面やAPIの応答を作るファイルです。 | ソース内の説明コメント |
| [lib/site-urls.ts](../lib/site-urls.ts) | サイトの基準URLと、Confluence認証の戻り先URLを定義するファイルです。 | ソース内の説明コメント |
| [lib/utils.ts](../lib/utils.ts) | 複数のclassNameを結合し、競合するTailwind指定を整理するファイルです。 | ソース内の説明コメント |
| [lib/workspace-copy.ts](../lib/workspace-copy.ts) | ワークスペースの場面・本文・画像などを、新しいワークスペースへ複製するファイルです。 | ソース内の説明コメント |
| [lib/workspace-custom-extensions.ts](../lib/workspace-custom-extensions.ts) | ワークスペースに登録する自作拡張のURL・入力・登録内容を管理するファイルです。 | ソース内の説明コメント |
| [lib/workspace-deletion.ts](../lib/workspace-deletion.ts) | 所有者の確認を行い、ワークスペースと関連データを削除するファイルです。 | ソース内の説明コメント |
| [lib/workspace-extension-catalog.ts](../lib/workspace-extension-catalog.ts) | 提供する拡張機能の種類と、連携する機能の一覧を定義するファイルです。 | ソース内の説明コメント |
| [lib/workspace-members.ts](../lib/workspace-members.ts) | 参加者一覧を作り、参加権限の変更や参加解除を行うファイルです。 | ソース内の説明コメント |

## lllm

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [lllm/README.md](../lllm/README.md) | AI STUDIOの利用手順、画像編集、データの扱いを説明するファイルです。 | 文書・公開用設定 |
| [lllm/chat-crypto.js](../lllm/chat-crypto.js) | チャットで使うブラウザー側の暗号処理を用意するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [lllm/privacy-crypto.js](../lllm/privacy-crypto.js) | 画像などの暗号化通信に使うブラウザー側の暗号処理を用意するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [lllm/queue.js](../lllm/queue.js) | AI処理の順番待ち・利用順・再試行と、待機中の画面表示を管理するファイルです。 | ソース内の説明コメント |
| [lllm/relay.js](../lllm/relay.js) | ブラウザーから暗号化した要求を中継へ渡し、結果を受け取るファイルです。 | ソース内の説明コメント |
| [lllm/studio.css](../lllm/studio.css) | AI STUDIOの画面配置・色・表示状態を定義するファイルです。 | ソース内の説明コメント |
| [lllm/studio.js](../lllm/studio.js) | AI STUDIOのタブ・チャット・画像生成と編集・状態表示を管理するファイルです。 | ソース内の説明コメント |
| [lllm/vault.js](../lllm/vault.js) | 生成画像の表示・受信・一時的な保持と、表示を閉じる処理を支えるファイルです。 | ソース内の説明コメント |

## public

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [public/favicon.svg](../public/favicon.svg) | サイトのアイコンの形をSVGで定義するファイルです。 | 設定・素材 |
| [public/file.svg](../public/file.svg) | ファイルを表すアイコン素材の形をSVGで定義するファイルです。 | 設定・素材 |
| [public/globe.svg](../public/globe.svg) | 地球を表すアイコン素材の形をSVGで定義するファイルです。 | 設定・素材 |
| [public/window.svg](../public/window.svg) | ウィンドウを表すアイコン素材の形をSVGで定義するファイルです。 | 設定・素材 |

## scripts

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [scripts/build-verified.sh](../scripts/build-verified.sh) | ビルド処理を時間制限付きで実行し、失敗を呼び出し元へ返すファイルです。 | ソース内の説明コメント |
| [scripts/install-ci.sh](../scripts/install-ci.sh) | 依存物のインストールを、同時実行と時間制限を管理して行うファイルです。 | ソース内の説明コメント |
| [scripts/sites-env.sh](../scripts/sites-env.sh) | 開発用コマンドに、プロジェクト内の書き込み先などの環境を用意するファイルです。 | ソース内の説明コメント |

## server

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [server/README.md](../server/README.md) | 公開サイトとPCのAI制御をつなぐ仕組みと、認証・暗号化・一時データの扱いを説明するファイルです。 | 文書・公開用設定 |
| [server/Start-AI-Control.ps1](../server/Start-AI-Control.ps1) | WindowsでAI制御側の起動手順を実行するファイルです。 | ソース内の説明コメント |
| [server/lllm-connector.cjs](../server/lllm-connector.cjs) | PCから公開サイトの中継へ接続し、暗号化されたAI処理要求を受け渡すファイルです。 | ソース内の説明コメント |
| [server/private-images.cjs](../server/private-images.cjs) | 画像結果を暗号化してメモリに保持し、期限や受信状況に応じて破棄するファイルです。 | ソース内の説明コメント |
| [server/server.cjs](../server/server.cjs) | PC側の制御用HTTP窓口を作り、モデル状態・順番待ち・処理要求を振り分けるファイルです。 | ソース内の説明コメント |

## tests

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [tests/auth-security.test.mjs](../tests/auth-security.test.mjs) | ログイン確認、アカウント識別、既存所有者の移行を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/confluence-download-compat.test.ts](../tests/confluence-download-compat.test.ts) | 添付画像の取得経路と形式の互換性を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/confluence-download-limits.test.ts](../tests/confluence-download-limits.test.ts) | 画像の取得容量とリダイレクト時の読み捨てを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/confluence-image-import-plan.test.ts](../tests/confluence-image-import-plan.test.ts) | 画像と本文内の画像位置の対応付けを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/confluence-image-import.test.ts](../tests/confluence-image-import.test.ts) | 画像の取り込み、部分的な失敗、再試行、権限変更を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/confluence-local-save-concurrency.test.ts](../tests/confluence-local-save-concurrency.test.ts) | 本文と画像参照の同時更新・競合時の整合性を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/confluence-safe.test.ts](../tests/confluence-safe.test.ts) | ConfluenceのURL・HTML・認証先の検証を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/confluence-snapshot-stream.test.ts](../tests/confluence-snapshot-stream.test.ts) | 画像識別情報の照合と曖昧な候補の扱いを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/confluence-stored-image-slots.test.ts](../tests/confluence-stored-image-slots.test.ts) | 保存済みの自動・手動画像と本文中の位置の対応を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/creation-flows.test.mjs](../tests/creation-flows.test.mjs) | 作成画面から保存・権限確認までの流れを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/creation-validation.test.ts](../tests/creation-validation.test.ts) | ワークスペースと場面の作成入力の検証を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/dashboard-workspace-filters.test.ts](../tests/dashboard-workspace-filters.test.ts) | 一覧の検索・並べ替え・空状態や失敗時の表示を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/dependency-security-20261029.test.mjs](../tests/dependency-security-20261029.test.mjs) | 依存ライブラリの整合性・入力上限・画像生成時の扱いを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/dependency-security.test.mjs](../tests/dependency-security.test.mjs) | HTMLの除去処理と数式表示の入力条件を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/email-password-auth.test.ts](../tests/email-password-auth.test.ts) | 登録、メール確認、パスワード再設定、セッションとD1保存の動作を検証する。 | ソース内の説明コメント |
| [tests/fixtures/test-only-tls/README.txt](../tests/fixtures/test-only-tls/README.txt) | HTTPSの検証テストで使う証明書用データの目的を説明するファイルです。 | 文書・公開用設定 |
| [tests/helpers/workspace-source.mjs](../tests/helpers/workspace-source.mjs) | 分割されたワークスペース実装を、テストから確認しやすい形で読み込むファイルです。 | ソース内の説明コメント |
| [tests/http-response-security.test.ts](../tests/http-response-security.test.ts) | 利用者別ページやAPI、拡張ファイルの応答ヘッダーを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/lllm-access-security.test.mjs](../tests/lllm-access-security.test.mjs) | AI STUDIOの利用資格と、ワークスペースをまたぐアクセス制限を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/lllm-browser-launch.test.mjs](../tests/lllm-browser-launch.test.mjs) | 起動用の一時許可と、利用者・ワークスペースへの結び付けを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/lllm-connector-security.test.mjs](../tests/lllm-connector-security.test.mjs) | 権限が取り消された要求をPCの処理へ渡さない条件を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/lllm-model-startup-timeout.test.mjs](../tests/lllm-model-startup-timeout.test.mjs) | モデル起動待ちと停止待ちの時間上限を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/lllm-pagehide-late-response.test.mjs](../tests/lllm-pagehide-late-response.test.mjs) | ページを閉じたあとに遅れて届くAI応答の扱いを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/lllm-relay.test.mjs](../tests/lllm-relay.test.mjs) | 暗号化中継の認証、ジョブ所有者、断片送信と結果取得を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/lllm-revocation-ui.test.mjs](../tests/lllm-revocation-ui.test.mjs) | 利用権限取消時の画面・一時鍵・中継要求の片付けを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/oauth-state.test.ts](../tests/oauth-state.test.ts) | 外部認証から戻ったstateと、利用者・期限・対象の照合を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/og-edge-compat.test.mjs](../tests/og-edge-compat.test.mjs) | Worker向けの画像生成コードとWASMの互換性を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/phase2-security.test.mjs](../tests/phase2-security.test.mjs) | Confluence認証・同期・取得先の確認を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/public-discovery.test.mjs](../tests/public-discovery.test.mjs) | 公開トップページと非公開経路の検索向け案内を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/rendered-html.test.mjs](../tests/rendered-html.test.mjs) | 出力されたHTMLの日本語情報と認証画面を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/scene-draft-saver.test.ts](../tests/scene-draft-saver.test.ts) | 入力中の下書き保存、再試行、競合、古い応答の扱いを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/scene-restore-order.test.ts](../tests/scene-restore-order.test.ts) | 場面復元時の並び順と、繰り返し復元した場合の扱いを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/site-maintenance.test.mjs](../tests/site-maintenance.test.mjs) | 保守中のHTML・API・HEAD応答と入口での振り分けを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/ui-components.test.mjs](../tests/ui-components.test.mjs) | 共通UIの出力と、進捗・図表・サイドバーなどの表示を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/undici-tls-validation.test.mjs](../tests/undici-tls-validation.test.mjs) | HTTPS証明書の検証と、テスト用CAの扱いを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version19-participation.test.mjs](../tests/version19-participation.test.mjs) | 招待URL、参加申請、所有者による承認を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version20-confluence.test.mjs](../tests/version20-confluence.test.mjs) | Confluence URL、短縮リンク、画像取得経路を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version21-history.test.ts](../tests/version21-history.test.ts) | 場面ごとの編集履歴と、元に戻す・やり直す操作を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version22-scene-confluence.test.ts](../tests/version22-scene-confluence.test.ts) | 場面ごとの本文と添付画像の参照を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version23-confluence-images.test.ts](../tests/version23-confluence-images.test.ts) | 複数形式からの画像抽出と添付一覧の取得を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version24-confluence-snapshots.test.ts](../tests/version24-confluence-snapshots.test.ts) | 画像の保存スナップショットと断片の結合を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version25-confluence-resolver.test.ts](../tests/version25-confluence-resolver.test.ts) | 画像参照の重複整理と、取得候補の選択を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version26-confluence-diagnostics.test.ts](../tests/version26-confluence-diagnostics.test.ts) | 接続先と画像取得の失敗理由の診断を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version27-optional-attachment-metadata.test.ts](../tests/version27-optional-attachment-metadata.test.ts) | 必要な場合だけ補足する添付情報の取得を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version28-preflight-resolver-e2e.test.ts](../tests/version28-preflight-resolver-e2e.test.ts) | 事前診断から画像保存までの連携を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version29-redirect-auth.test.ts](../tests/version29-redirect-auth.test.ts) | 画像の転送先へ渡す認証情報と、失敗時の扱いを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version30-manual-image-fallback.test.ts](../tests/version30-manual-image-fallback.test.ts) | 取得できなかった画像の手動割り当てを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version31-scenes-display-names.test.ts](../tests/version31-scenes-display-names.test.ts) | 表示名の文字・長さの検証と、本人情報の更新を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version32-extended-markdown.test.ts](../tests/version32-extended-markdown.test.ts) | 表・脚注・数式・図などを含むMarkdown表示を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version33-invite-copy.test.ts](../tests/version33-invite-copy.test.ts) | 招待URLのコピーと、通常の方法が使えない場合の代替処理を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version34-workspace-deletion.test.ts](../tests/version34-workspace-deletion.test.ts) | 所有者の削除確認と、関連データの削除を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version35-chunked-manual-images.test.ts](../tests/version35-chunked-manual-images.test.ts) | 画像の分割送信と、セッションの利用権限を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version36-local-confluence-edit.test.ts](../tests/version36-local-confluence-edit.test.ts) | Confluence由来の本文の手元編集と保存・リセットを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version37-confluence-markdown-editor.test.ts](../tests/version37-confluence-markdown-editor.test.ts) | 本文入力中のフォーカスと、キーボード操作を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version38-scene-reorder.test.ts](../tests/version38-scene-reorder.test.ts) | 場面のドラッグ・キーボード並べ替えと保存を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version40-local-image-links.test.ts](../tests/version40-local-image-links.test.ts) | 本文の画像リンクを保存済み画像へ補う処理を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version40-local-images.test.ts](../tests/version40-local-images.test.ts) | 手元の本文中の画像URLと、保存画像の対応を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version42-local-image-editor.test.ts](../tests/version42-local-image-editor.test.ts) | 本文中の画像の追加・削除・管理位置の同期を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version43-local-image-paste.test.ts](../tests/version43-local-image-paste.test.ts) | ファイル選択とクリップボードからの画像追加を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/version44-scene-title-heading.test.ts](../tests/version44-scene-title-heading.test.ts) | ストーリー表示の見出しと、選択中の場面名を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/workspace-copy.test.ts](../tests/workspace-copy.test.ts) | 本文・場面・画像を含む独立した複製と、途中失敗の扱いを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/workspace-custom-extensions.test.ts](../tests/workspace-custom-extensions.test.ts) | 自作拡張のURL検証、登録、停止、一覧の分離を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/workspace-extension-management.test.ts](../tests/workspace-extension-management.test.ts) | 拡張機能の登録状態・利用可否・変更権限を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/workspace-extension-providers.test.ts](../tests/workspace-extension-providers.test.ts) | 拡張の提供元と、所有者による明示的な引き継ぎを確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/workspace-list-membership.test.ts](../tests/workspace-list-membership.test.ts) | 利用者の参加情報に基づくワークスペース一覧を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/workspace-member-management.test.ts](../tests/workspace-member-management.test.ts) | 参加者の権限変更と参加解除を確認するテストを定義するファイルです。 | ソース内の説明コメント |
| [tests/wrangler.local.jsonc](../tests/wrangler.local.jsonc) | テストで使うローカルDBの設定を指定するファイルです。 | 設定・素材 |

## vendor

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [vendor/shadcn-tailwind-4.13.0.LICENSE.md](../vendor/shadcn-tailwind-4.13.0.LICENSE.md) | 同梱したUIスタイルの利用条件と著作権表示を保持するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/shadcn-tailwind-4.13.0.css](../vendor/shadcn-tailwind-4.13.0.css) | UI部品に必要な共通スタイルを収録するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/HarfBuzz-LICENSE](../vendor/vercel-og/HarfBuzz-LICENSE) | 文字の組版に使うHarfBuzzの利用条件と著作権表示を保持するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/LICENSE](../vendor/vercel-og/LICENSE) | 画像生成ライブラリの利用条件と著作権表示を保持するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/README.md](../vendor/vercel-og/README.md) | 同梱した画像生成ライブラリと、このプロジェクト用の調整を説明するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/UPSTREAM.json](../vendor/vercel-og/UPSTREAM.json) | 画像生成ライブラリの取り込み元と、同梱版の情報を記録するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/Geist-Regular.ttf](../vendor/vercel-og/dist/Geist-Regular.ttf) | 画像生成で使うフォントの字形データを持つファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/hb.wasm](../vendor/vercel-og/dist/hb.wasm) | 文字の字形や並びを整えるHarfBuzzの実行データを持つファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/index.edge.d.ts](../vendor/vercel-og/dist/index.edge.d.ts) | edge環境向け画像生成APIの型を宣言するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/index.edge.js](../vendor/vercel-og/dist/index.edge.js) | Workerなどのedge環境向けに、画像生成機能を提供するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/index.node.d.ts](../vendor/vercel-og/dist/index.node.d.ts) | Node向け画像生成APIの型を宣言するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/index.node.js](../vendor/vercel-og/dist/index.node.js) | Node.js向けに画像生成機能を提供する、同梱済みのライブラリ本体になるファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/resvg.wasm](../vendor/vercel-og/dist/resvg.wasm) | SVGを画像へ描画する処理の実行データを持つファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/types.d.ts](../vendor/vercel-og/dist/types.d.ts) | 画像生成ライブラリの設定値や受け渡すデータの型を定義するファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/dist/yoga.wasm](../vendor/vercel-og/dist/yoga.wasm) | 画像内の要素配置を計算するYogaの実行データを持つファイルです。 | 同梱ライブラリ・生成済みファイル |
| [vendor/vercel-og/package.json](../vendor/vercel-og/package.json) | 同梱した画像生成ライブラリの公開入口と依存関係を定義するファイルです。 | 同梱ライブラリ・生成済みファイル |

## worker

| ファイル | 役割 | 読み方 |
| --- | --- | --- |
| [worker/index.ts](../worker/index.ts) | Cloudflareで要求を受け取り、保守画面・画像処理・アプリ本体へ振り分けるファイルです。 | ソース内の説明コメント |
