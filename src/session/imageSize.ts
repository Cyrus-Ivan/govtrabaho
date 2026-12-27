/**
 * Width and height from an image's header, without decoding it. A small file can declare enormous
 * dimensions, which would freeze or crash the tab once the browser decodes it. Returns null when
 * the header cannot be read (the browser will not show such an image either).
 */
export function imageSize(b: Uint8Array): { width: number; height: number } | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const text = (at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));
  try {
    if (text(1, 3) === 'PNG') return { width: v.getUint32(16), height: v.getUint32(20) };
    if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') return webpSize(v, text(12, 4));
    if (v.getUint16(0) === 0xffd8) return jpegSize(v);
  } catch {
    // Cut short: reading past the end throws a RangeError.
  }
  return null;
}

function webpSize(v: DataView, chunk: string) {
  const uint24 = (at: number) => v.getUint16(at, true) | (v.getUint8(at + 2) << 16);
  if (chunk === 'VP8X') return { width: uint24(24) + 1, height: uint24(27) + 1 };
  if (chunk === 'VP8L') {
    const bits = v.getUint32(21, true);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8 ')
    return { width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff };
  return null;
}

function jpegSize(v: DataView) {
  let at = 2;
  for (;;) {
    if (v.getUint8(at) !== 0xff) return null;
    const marker = v.getUint8(at + 1);
    if (marker === 0xff) {
      at += 1; // padding
      continue;
    }
    // Start-of-frame markers hold the size; C4, C8 and CC are other segments in the same range.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { width: v.getUint16(at + 7), height: v.getUint16(at + 5) };
    at += 2 + v.getUint16(at + 2);
  }
}
