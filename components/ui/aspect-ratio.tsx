// 内容の縦横比を保つ枠に使う共通部品を用意するファイルです。

"use client"

import { AspectRatio as AspectRatioPrimitive } from "radix-ui"

// 表示する画面の構造を組み立てる。
function AspectRatio({
  ...props
}: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />
}

export { AspectRatio }
