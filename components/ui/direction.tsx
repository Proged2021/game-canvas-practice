// 文字や部品の左右方向の指定に使う共通部品を用意するファイルです。

"use client"

import * as React from "react"
import { Direction } from "radix-ui"

// 表示する画面の構造を組み立てる。
function DirectionProvider({
  dir,
  direction,
  children,
}: React.ComponentProps<typeof Direction.DirectionProvider> & {
  direction?: React.ComponentProps<typeof Direction.DirectionProvider>["dir"]
}) {
  return (
    <Direction.DirectionProvider dir={direction ?? dir}>
      {children}
    </Direction.DirectionProvider>
  )
}

const useDirection = Direction.useDirection

export { DirectionProvider, useDirection }
