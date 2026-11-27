// 画面幅がモバイル向けの条件に当てはまるかを管理するファイルです。

import * as React from "react"

const MOBILE_BREAKPOINT = 768

// 表示の反映後に動く処理を登録する。
export function useIsMobile() {
  // isMobileが現在の状態、setIsMobileがその更新をReactへ知らせる関数。
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  // 表示の反映後に動く処理を登録する。
  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}
