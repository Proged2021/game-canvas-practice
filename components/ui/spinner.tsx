// 処理中を表す表示に使う共通部品を用意するファイルです。

import { Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

// 表示する画面の構造を組み立てる。
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
