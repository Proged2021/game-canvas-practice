// ワークスペースの操作管理と画面表示をつなぐ入口になるファイルです。

"use client";

import { Loader2 } from 'lucide-react';
import { WorkspaceScreen } from './workspace/workspace-screen';
import { useWorkspaceController } from './workspace/use-workspace-controller';
import type { WorkspaceClientProps } from './workspace/types';
export type { WorkspaceData } from './workspace/types';

// 表示する画面の構造を組み立てる。
export function WorkspaceClient(props: WorkspaceClientProps) {
  const workspace = useWorkspaceController(props);
  // 「!workspace.data」の場合は、ここで結果を返して後続の処理に進まない。
  if (!workspace.data) return <main className="loading-screen"><Loader2 className="spin" />ワークスペースを読み込んでいます</main>;
  return <WorkspaceScreen workspace={{ ...workspace, data: workspace.data }} />;
}
