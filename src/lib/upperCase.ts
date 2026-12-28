import { toPrintable } from './printable';

/** An email address, also inside other text such as "0917 123 4567 / juana@example.com". */
const EMAIL = /([^\s@/,;:()<>]+@[^\s@/,;:()<>]+\.[^\s@/,;:()<>]+)/;

const upperChar = (ch: string) => {
  const upper = ch.toUpperCase();
  // The capital of "µ" is a Greek letter the forms' font does not have.
  return toPrintable(upper).lost.length > 0 ? ch : upper;
};

/** Text in capital letters as the PDS prints it. Email addresses stay as they were typed. */
export function upperCaseAnswer(text: string): string {
  return text
    .split(EMAIL)
    .map((part, i) => (i % 2 === 1 ? part : Array.from(part, upperChar).join('')))
    .join('');
}
