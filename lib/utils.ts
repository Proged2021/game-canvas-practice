// 複数のclassNameを結合し、競合するTailwind指定を整理するファイルです。

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// cnはinputsを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
