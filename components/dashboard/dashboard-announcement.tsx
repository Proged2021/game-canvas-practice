// お知らせの日付・タイトル・本文を画面に表示するファイルです。

import { Sparkles } from "lucide-react";
import { dashboardAnnouncement } from "@/lib/dashboard/announcement";

// 表示する画面の構造を組み立てる。
export function DashboardAnnouncement() {
  return <section className="dashboard-update" aria-labelledby="dashboard-update-title">
    <p className="dashboard-update-meta"><Sparkles size={14} aria-hidden="true" /><span>お知らせ</span><time dateTime={dashboardAnnouncement.date}>{dashboardAnnouncement.dateLabel}</time></p>
    <h2 id="dashboard-update-title">{dashboardAnnouncement.title}</h2>
    {dashboardAnnouncement.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
  </section>;
}
