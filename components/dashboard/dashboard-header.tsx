// ダッシュボードの上部に、作成ボタンとログアウト操作を表示する。
import { Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmailSignOut } from "@/components/email-sign-out";

// 表示する画面の構造を組み立てる。
export function DashboardHeader({ signOutPath, showCreateDialog }: { signOutPath: string; showCreateDialog(): void }) {
  return <header className="dash-topbar">
    <div className="brand">
      <span className="brand-mark"><Sparkles size={17} /></span>
      <span>Plotline</span>
    </div>
    <div className="dash-header-actions">
      <Button id="dashboard-create-workspace" className="primary-action header-create-button"
        onClick={showCreateDialog} aria-label="新しいワークスペースを作成">
        <Plus size={17} />ワークスペースを作成
      </Button>
      <div className="account">
        <span>ログイン済み</span>
        {/* トップページで選んだログアウト先を、操作を担当する部品へ渡す。 */}
        <EmailSignOut path={signOutPath} />
      </div>
    </div>
  </header>;
}
