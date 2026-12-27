/**
 * What the forms' font (Arimo) can print. Its files are split by script: `LATIN` is in the one every
 * export uses, `EXTENDED` (₱, ő, Ł…) in a second one that is loaded when an answer needs it.
 */
const LATIN =
  /^[\n\r\t\u0020-\u007e\u00a0-\u00ff\u0131\u0152\u0153\u02bb\u02bc\u02c6\u02da\u02dc\u2002\u2009\u200b\u2013\u2014\u2018-\u201a\u201c-\u201e\u2022\u2026\u2032\u2033\u2039\u203a\u2044\u20ac\u2122\u2191\u2193\u2212\u2215]$/;
const EXTENDED =
  /^[\u0100-\u0130\u0132-\u0151\u0154-\u02ba\u02bd-\u02c5\u02c7-\u02cc\u02ce-\u02d7\u1d00-\u1dbf\u1e00-\u1e9f\u1ef2-\u1eff\u2020\u20a0-\u20ab\u20ad-\u20be\u2113\u2c60-\u2c7f]$/;

/** Symbols the font lacks that read the same in plain characters. */
const SPELLED: Record<string, string> = {
  '≥': '>=',
  '≤': '<=',
  '≠': '=/=',
  '≈': '~',
  '→': '->',
  '←': '<-',
  '⇒': '=>',
  '№': 'No.',
  '✓': '/',
  '✔': '/',
  '■': '•',
  '▪': '•',
  '●': '•',
  '◦': '•',
  '‐': '-',
  '‑': '-',
  '‒': '–',
  '―': '—',
  '\u2028': '\n',
  '\u2029': '\n',
};
/** Characters with no look of their own: controls, joiners, direction marks, emoji variants. */
// eslint-disable-next-line no-control-regex -- these are the characters being removed
const INVISIBLE = /[\p{Cf}\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]|\ufe0e|\ufe0f/gu;

/** Printed where a character cannot be, so a gap in a sworn form is never silent. */
export const UNPRINTABLE_MARK = '?';

export const needsExtendedFont = (text: string) => [...text].some((ch) => EXTENDED.test(ch));

/**
 * Text as the forms can print it, and the characters that had to be replaced by a mark (emoji and
 * other scripts, mostly).
 */
export function toPrintable(text: string): { text: string; lost: string[] } {
  const lost = new Set<string>();
  let out = '';
  // Composed form first: "n" + a combining tilde is one character in the font.
  for (const ch of text.normalize('NFC').replace(INVISIBLE, '')) {
    if (LATIN.test(ch) || EXTENDED.test(ch)) out += ch;
    else if (SPELLED[ch]) out += SPELLED[ch];
    else if (/^\s$/u.test(ch)) out += ' ';
    else {
      lost.add(ch);
      out += UNPRINTABLE_MARK;
    }
  }
  return { text: out, lost: [...lost] };
}
