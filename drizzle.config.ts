// DB構造から移行ファイルを生成するときの入力と出力先を指定するファイルです。

import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./db/schema.ts",
  dialect: "sqlite",
});
