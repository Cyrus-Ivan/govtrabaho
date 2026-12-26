import { imageSize } from './imageSize';

const bytes = (...parts: Array<string | number[]>) =>
  Uint8Array.from(
    parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)),
  );

describe('imageSize', () => {
  it('reads PNG, JPEG and WebP headers', () => {
    const png = bytes([0x89], 'PNG\r\n\x1a\n', [0, 0, 0, 13], 'IHDR', [0, 0, 2, 88, 0, 0, 3, 3]);
    expect(imageSize(png)).toEqual({ width: 600, height: 771 });

    // An APP0 segment comes before the frame header.
    const jpeg = bytes([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 1], [0xff, 0xc0, 0, 11, 8, 3, 3, 2, 88]);
    expect(imageSize(jpeg)).toEqual({ width: 600, height: 771 });

    const vp8x = bytes(
      'RIFF',
      [0, 0, 0, 0],
      'WEBPVP8X',
      [10, 0, 0, 0, 0, 0, 0, 0],
      [87, 2, 0, 2, 3, 0],
    );
    expect(imageSize(vp8x)).toEqual({ width: 600, height: 771 });
  });

  it('gives null for anything it cannot read, without looping or throwing', () => {
    expect(imageSize(new Uint8Array())).toBeNull();
    expect(imageSize(bytes('hello world, not an image'))).toBeNull();
    expect(imageSize(bytes([0xff, 0xd8, 0xff, 0xe0, 0, 16]))).toBeNull();
  });
});
