// 取得したConfluence画像を、本文中のどの画像位置へ対応付けるか計画するファイルです。

import { normalizeManualFilename } from "./confluence-manual-images.ts";
import { normalizeConfluenceFilename } from "./confluence-safe.ts";
import type { SnapshotImage } from "./confluence-snapshot.ts";

// ImportSlotで扱う項目を定義する。主な項目はslotKey・label。
type ImportSlot = { slotKey: string; label: string };

// filenameはvalueを受け取り、returnに書いた結果を呼び出し元へ渡す。
function filename(value: string) {
  return normalizeManualFilename(normalizeConfluenceFilename(value));
}

// contentIdentityはassetを受け取り、returnに書いた結果を呼び出し元へ渡す。
function contentIdentity(asset: SnapshotImage) {
  return `${asset.sha256}:${asset.mime}:${asset.bytes.byteLength}`;
}

/** Plan placements without replacing saved slots or changing any input data. */
export function planConfluenceImageImport(input: {
  slots: ImportSlot[];
  savedSlots: Map<string, string>;
  assets: SnapshotImage[];
}) {
  const candidatesByName = new Map<string, SnapshotImage[]>();
  // input.assetsの要素を1つずつ取り出して処理する。
  for (const asset of input.assets) {
    const names = new Set([
      asset.reference.normalizedFilename,
      asset.reference.filename,
      asset.filename,
    ].map(filename).filter(Boolean));
    for (const name of names) {
      const candidates = candidatesByName.get(name) ?? [];
      candidates.push(asset);
      candidatesByName.set(name, candidates);
    }
  }

  const assignments: Array<{ slotKey: string; assetKey: string }> = [];
  const selectedAssets = new Map<string, SnapshotImage>();
  let alreadySaved = 0;
  let unmatched = 0;
  // input.slotsの要素を1つずつ取り出して処理する。
  for (const slot of input.slots) {
    if (input.savedSlots.has(slot.slotKey)) {
      alreadySaved += 1;
      continue;
    }
    const candidates = candidatesByName.get(filename(slot.label)) ?? [];
    const selected = candidates[0];
    if (!selected || candidates.some((candidate) => contentIdentity(candidate) !== contentIdentity(selected))) {
      unmatched += 1;
      continue;
    }
    assignments.push({ slotKey: slot.slotKey, assetKey: selected.assetKey });
    selectedAssets.set(selected.assetKey, selected);
  }

  return { assignments, assets: [...selectedAssets.values()], alreadySaved, unmatched };
}
