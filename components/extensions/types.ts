// 拡張機能・一覧の分類・操作・登録フォームで使うデータの形を定義するファイルです。

// Extensionで扱う項目を定義する。主な項目はid・name・description・kind。
export type Extension = {
  id: string;
  name: string;
  description: string;
  kind: "integrated" | "custom";
  visibility: "workspace";
  group: string;
  features?: string[];
  workspaceName?: string;
  reason?: string;
  installed: boolean;
  available: boolean;
  enabled: boolean;
  configured: boolean;
  online: boolean | null;
  url?: string;
};

// Catalogで扱う項目を定義する。主な項目はworkspace・canManage・extensions・catalog。workspace・catalogは省略できる。
export type Catalog = {
  workspace?: { name: string; slug: string; role: string };
  canManage: boolean;
  extensions: Extension[];
  catalog?: Extension[];
  lllmProvisioningRequired?: boolean;
};

// Tabで受け付ける値を「installed」「catalog」「custom」に限定する。
export type Tab = "installed" | "catalog" | "custom";
// Actionで扱う項目を定義する。主な項目はextension・kind。
export type Action = {
  extension: Extension;
  kind: "add" | "resume" | "pause" | "remove";
};
// Draftで扱う項目を定義する。主な項目はname・description・url・group。
export type Draft = { name: string; description: string; url: string; group: string };
// WorkspaceExtensionsPropsで扱う項目を定義する。主な項目はslug・initiallyOpen・presentation。initiallyOpen・presentationは省略できる。
export type WorkspaceExtensionsProps = {
  slug: string;
  initiallyOpen?: boolean;
  presentation?: "dialog" | "page";
};
