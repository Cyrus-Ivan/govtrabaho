/** Parse "1.65" or "1,65". Returns null for empty input and NaN for anything that is not a number. */
export function parseDecimal(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (!t) return null;
  return /^\d+(\.\d+)?$|^\.\d+$/.test(t) ? Number(t) : NaN;
}

/**
 * Parse a peso amount: "21877", "21877.5", "21,877.00" or "₱21,877.00". Commas must group
 * thousands. Returns null for empty input and NaN for anything that is not an amount.
 */
export function parseAmount(text: string): number | null {
  const t = text.trim().replace(/^(₱|php)\s*/i, '');
  if (!t) return null;
  return /^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/.test(t) ? Number(t.replace(/,/g, '')) : NaN;
}

/** An amount in figures with thousands separators and 2 decimals: 21877 → "21,877.00". */
export function formatAmount(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
