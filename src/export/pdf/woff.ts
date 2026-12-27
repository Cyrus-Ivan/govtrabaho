/**
 * Unpack a WOFF font into the plain font file inside it. The PDF library reads WOFF too, but
 * decompresses a table again for every letter it looks up, which took most of the export's time.
 */
export async function unpackWoff(woff: Uint8Array): Promise<Uint8Array> {
  // Older browsers cannot decompress it here; the export is only slower for them.
  if (typeof DecompressionStream === 'undefined') return woff;
  const view = new DataView(woff.buffer, woff.byteOffset, woff.byteLength);
  if (view.getUint32(0) !== 0x774f4646 /* wOFF */) return woff;
  const count = view.getUint16(12);
  const tables = await Promise.all(
    Array.from({ length: count }, async (_, i) => {
      const at = 44 + i * 20;
      const [tag, offset, packed, length, checksum] = [0, 4, 8, 12, 16].map((d) =>
        view.getUint32(at + d),
      ) as [number, number, number, number, number];
      const data = woff.subarray(offset, offset + packed);
      return { tag, checksum, data: packed === length ? data : await inflate(data) };
    }),
  );

  const padded = (n: number) => (n + 3) & ~3;
  const header = 12 + count * 16;
  const out = new Uint8Array(header + tables.reduce((sum, t) => sum + padded(t.data.length), 0));
  const to = new DataView(out.buffer);
  const power = Math.floor(Math.log2(count));
  to.setUint32(0, view.getUint32(4));
  to.setUint16(4, count);
  to.setUint16(6, 2 ** power * 16);
  to.setUint16(8, power);
  to.setUint16(10, count * 16 - 2 ** power * 16);
  let offset = header;
  tables.forEach((t, i) => {
    const at = 12 + i * 16;
    to.setUint32(at, t.tag);
    to.setUint32(at + 4, t.checksum);
    to.setUint32(at + 8, offset);
    to.setUint32(at + 12, t.data.length);
    out.set(t.data, offset);
    offset += padded(t.data.length);
  });
  return out;
}

async function inflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
