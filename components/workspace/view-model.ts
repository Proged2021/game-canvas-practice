// 画面の部品が受け取る、状態と操作のまとまりの型を定義するファイルです。

import type { useWorkspaceController } from './use-workspace-controller';
import type { WorkspaceData } from './types';

// WorkspaceViewModelは、引数などに使う値の形を表す。右辺でどの型を組み合わせているか確認する。
export type WorkspaceViewModel = ReturnType<typeof useWorkspaceController> & { data: WorkspaceData };
