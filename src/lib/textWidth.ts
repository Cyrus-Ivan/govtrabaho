/**
 * Width of text in Arial (and Arimo, its metric-compatible twin) without loading a font, so page
 * breaks are the same in the preview, in print and in the PDF. Widths are 1/1000 em for the printable
 * ASCII characters, from the Arial metrics; accented letters are as wide as the plain letter, and
 * anything else counts as a wide character.
 */
const REGULAR = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667,
  611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667,
  667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500,
  222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667,
  611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667,
  667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556,
  278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];
const OTHER = 722;
/** Marks and letters as wide as the font is tall. */
const FULL = new Set('—…™‰ÆŒæœ½¼¾©®');
const FULL_WIDTH = 1000;

/** Accented letters are as wide as their plain letter. */
const plain = (ch: string) => (ch < '\u0080' ? ch : ch.normalize('NFD')[0]!);

export function textWidth(text: string, size: number, bold = false): number {
  const table = bold ? BOLD : REGULAR;
  let units = 0;
  for (const ch of text)
    units += FULL.has(ch) ? FULL_WIDTH : (table[plain(ch).charCodeAt(0) - 32] ?? OTHER);
  return (units * size) / 1000;
}

/**
 * Break text into lines no wider than `width` (the first line may be narrower, to sit beside a
 * label). Line breaks in the text are kept; a word wider than a line is split.
 */
export function wrapText(
  text: string,
  size: number,
  width: number,
  options: { bold?: boolean; firstLineWidth?: number } = {},
): string[] {
  const { bold = false, firstLineWidth = width } = options;
  const lines: string[] = [];
  const limit = () => (lines.length === 0 ? firstLineWidth : width);
  const measure = (s: string) => textWidth(s, size, bold);
  for (const paragraph of text.split(/\r?\n/)) {
    let line = '';
    for (let word of paragraph.split(/\s+/).filter(Boolean)) {
      const joined = line ? `${line} ${word}` : word;
      if (measure(joined) <= limit()) {
        line = joined;
        continue;
      }
      if (line) {
        lines.push(line);
      }
      while (measure(word) > limit()) {
        let n = word.length - 1;
        while (n > 1 && measure(word.slice(0, n)) > limit()) n--;
        lines.push(word.slice(0, n));
        word = word.slice(n);
      }
      line = word;
    }
    lines.push(line);
  }
  return lines;
}
