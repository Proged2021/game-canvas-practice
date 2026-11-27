// Cloudflareで要求を受け取り、保守画面・画像処理・アプリ本体へ振り分けるファイルです。

/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";
import { PLOTLINE_RUNTIME_VERSION } from "../lib/runtime-version";
import { siteMaintenanceResponse } from "../lib/site-maintenance";
import { applicationResponseHeaders } from "../lib/http-response-security";

// Envで扱う項目を定義する。主な項目はSITE_MAINTENANCE・ASSETS・DB・IMAGES。SITE_MAINTENANCEは省略できる。
interface Env {
  SITE_MAINTENANCE?: string;
  ASSETS: Fetcher;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

// ExecutionContextで扱う項目を定義する。主な項目はwaitUntil・passThroughOnException。
interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (env.SITE_MAINTENANCE === "1") return siteMaintenanceResponse(request);
    const url = new URL(request.url);

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    const response = await handler.fetch(request, env, ctx);
    const headers = applicationResponseHeaders(url.pathname, response.headers);
    headers.set("x-plotline-version", PLOTLINE_RUNTIME_VERSION);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};

export default worker;
