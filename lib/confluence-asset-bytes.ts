// 画像のバイト列を分割・結合し、保存済み画像のHTTP応答を作るファイルです。

export const CONFLUENCE_ASSET_CHUNK_BYTES = 256 * 1024;

// chunkAssetBytesはbytes・sizeを受け取り、returnに書いた結果を呼び出し元へ渡す。
export function chunkAssetBytes(bytes: ArrayBuffer, size = CONFLUENCE_ASSET_CHUNK_BYTES) {
  const input = new Uint8Array(bytes);
  const chunks: Uint8Array[] = [];
  for (let offset = 0; offset < input.byteLength; offset += size)
    chunks.push(input.slice(offset, Math.min(input.byteLength, offset + size)));
  return chunks;
}

// 各要素を変換して新しい配列を作る。
export function joinAssetChunks(chunks: Array<Uint8Array | ArrayBuffer | number[]>) {
  // 各要素を変換して新しい配列を作る。得られた値をvaluesに入れる。
  const values = chunks.map((chunk) => chunk instanceof Uint8Array
    ? chunk
    : chunk instanceof ArrayBuffer ? new Uint8Array(chunk) : Uint8Array.from(chunk));
  const total = values.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  // valuesの要素を1つずつ取り出して処理する。
  for (const chunk of values) { result.set(chunk, offset); offset += chunk.byteLength; }
  return result;
}

// 呼び出し元へ返すJSON応答を作る。
export function createStoredAssetResponse(
  mime: string,
  byteSize: number,
  chunks: Array<Uint8Array | ArrayBuffer | number[]>,
) {
  const bytes = joinAssetChunks(chunks);
  // 「bytes.byteLength !== byteSize」の場合は、ここで結果を返して後続の処理に進まない。
  if (bytes.byteLength !== byteSize)
    return Response.json({ error: "保存画像を復元できませんでした" }, { status: 500 });
  return new Response(bytes, {
    status: 200,
    headers: {
      "content-type": mime,
      "content-length": String(bytes.byteLength),
      "content-disposition": "inline",
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}
