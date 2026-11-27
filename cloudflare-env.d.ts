// Cloudflareで提供されるDBや画像処理、環境設定の型を宣言するファイルです。

// Envで扱う項目を定義する。主な項目はEMAIL_AUTH_SECRET・RESEND_API_KEY・EMAIL_FROM・ASSETS。
interface Env {
  EMAIL_AUTH_SECRET?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  ASSETS: Fetcher;
  DB: D1Database;
  ATLASSIAN_CLIENT_ID?: string;
  ATLASSIAN_CLIENT_SECRET?: string;
  TOKEN_ENCRYPTION_KEY?: string;
    LLLM_CONNECTOR_TOKEN?: string;
    LLLM_PUBLIC_KEY?: string;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: {
          format: string;
          quality: number;
        }): Promise<{ response(): Response }>;
      };
    };
  };
}

declare namespace Cloudflare {
  interface Env {
    EMAIL_AUTH_SECRET?: string;
    RESEND_API_KEY?: string;
    EMAIL_FROM?: string;
    DB: D1Database;
    ATLASSIAN_CLIENT_ID?: string;
    ATLASSIAN_CLIENT_SECRET?: string;
    TOKEN_ENCRYPTION_KEY?: string;
    LLLM_CONNECTOR_TOKEN?: string;
    LLLM_PUBLIC_KEY?: string;
  }
}
