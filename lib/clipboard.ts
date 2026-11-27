// 文字列をクリップボードへコピーし、通常の方法が使えない場合の代替処理も行うファイルです。

// CopyMethodで受け付ける値を「clipboard」「fallback」「failed」に限定する。
export type CopyMethod = "clipboard" | "fallback" | "failed";

// CopyEnvironmentで扱う項目を定義する。主な項目はnavigator・document。navigator・documentは省略できる。
type CopyEnvironment = {
  navigator?: Navigator | null;
  document?: Document | null;
};

function browserEnvironment(): CopyEnvironment {
  return {
    navigator: typeof navigator === "undefined" ? null : navigator,
    document: typeof document === "undefined" ? null : document,
  };
}

function fallbackCopy(text: string, documentObject: Document | null | undefined) {
  // 「!documentObject?.body」の場合は、ここで結果を返して後続の処理に進まない。
  if (!documentObject?.body) return false;
  const textarea = documentObject.createElement("textarea");
  const activeElement = documentObject.activeElement
    && typeof (documentObject.activeElement as HTMLElement).focus === "function"
    ? documentObject.activeElement as HTMLElement
    : null;
  const selection = documentObject.getSelection?.() ?? null;
  const previousRanges: Range[] = [];
  if (selection) {
    for (let index = 0; index < selection.rangeCount; index += 1)
      previousRanges.push(selection.getRangeAt(index).cloneRange());
  }
  textarea.value = text;
  textarea.readOnly = true;
  textarea.tabIndex = -1;
  textarea.setAttribute("aria-hidden", "true");
  Object.assign(textarea.style, {
    position: "fixed",
    inset: "-9999px auto auto -9999px",
    opacity: "0",
    pointerEvents: "none",
  });
  documentObject.body.appendChild(textarea);
  // 失敗はcatchで扱う。成功・失敗にかかわらずfinallyが最後に動く。
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return typeof documentObject.execCommand === "function"
      && documentObject.execCommand("copy") === true;
  } catch {
    return false;
  } finally {
    try {
      textarea.remove();
    } catch {
      textarea.parentNode?.removeChild(textarea);
    }
    try {
      selection?.removeAllRanges();
      for (const range of previousRanges) selection?.addRange(range);
    } catch {
      // A detached iframe selection may no longer be restorable.
    }
    try {
      activeElement?.focus({ preventScroll: true });
    } catch {
      // The prior element may have been removed while the copy operation was running.
    }
  }
}

// copyTextWithFallbackはtext・environmentを受け取り、returnに書いた結果を呼び出し元へ渡す。
export async function copyTextWithFallback(
  text: string,
  environment: CopyEnvironment = browserEnvironment(),
): Promise<CopyMethod> {
  // エラーが起きる可能性のある処理をまとめ、失敗時はcatchへ進む。
  try {
    if (environment.navigator?.clipboard?.writeText) {
      await environment.navigator.clipboard.writeText(text);
      return "clipboard";
    }
  } catch {
    // Permission, iframe and secure-context failures intentionally continue to the DOM fallback.
  }
  return fallbackCopy(text, environment.document) ? "fallback" : "failed";
}
