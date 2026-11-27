// 読み込み中に内容の代わりに置く枠に使う共通部品を用意するファイルです。

import { cn } from "@/lib/utils"

// 表示する画面の構造を組み立てる。
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-accent", className)}
      {...props}
    />
  )
}

export { Skeleton }
