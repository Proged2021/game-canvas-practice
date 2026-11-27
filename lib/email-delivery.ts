// 登録確認メールと再設定メールを組み立て、サーバーからResendへ送る。
import type { AuthEmail } from "./email-auth-core";

export type EmailDeliveryConfig = { apiKey: string; from: string; origin: string };
// HTMLの記号に見える文字を変換し、リンクの値として安全に埋め込む。
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
// 配信サービスから成功を受け取るまで、送信完了にはしない。
export async function sendAuthEmail(config: EmailDeliveryConfig, mail: AuthEmail, transport: typeof fetch = fetch) {
  // メールに入れるURLが、HTTPSのGame Canvas自身を指すことを確認する。
  const url = new URL(mail.url);
  if (url.origin !== config.origin || url.protocol !== "https:") throw new Error("Invalid authentication email URL");
  // メールの用途を見て、件名とボタンに使う文を選ぶ。
  const verify = mail.purpose === "verify";
  const title = verify ? "メールアドレスを確認してください" : "パスワードを再設定してください";
  const action = verify ? "メールアドレスを確認する" : "パスワードを再設定する";
  // 宛先と本文をResendに送る。テストではtransportに模擬の送信処理を渡せる。
  const response = await transport("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.from, to: [mail.to], subject: `Game Canvas：${title}`,
      text: `Game Canvas\n\n${title}。\n${mail.url}\n\n心当たりがない場合は、このメールを閉じてください。`,
      html: `<h1>Game Canvas</h1><p>${title}。</p><p><a href="${escape(mail.url)}">${action}</a></p><p>心当たりがない場合は、このメールを閉じてください。</p>`,
    }),
    // 配信サービスの応答を待つ時間を15秒に制限する。
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) { await response.body?.cancel(); throw new Error("Authentication email delivery failed"); }
  await response.body?.cancel();
}
