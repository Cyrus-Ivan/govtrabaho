import { isEmail, isMobile, isNA, isTelephone } from '@/forms/validate/rules';

/** Item 41 has three rows (C4 rows 52–54). */
export const REFERENCE_COUNT = 3;

/** Government-issued IDs suggested for item 42 (the user can type any other). */
export const GOVERNMENT_ID_SUGGESTIONS = [
  'Passport',
  'PhilSys National ID',
  'UMID',
  "Driver's License",
  'PRC ID',
  'GSIS eCard',
  'SSS ID',
  'Postal ID',
  "Voter's ID",
] as const;

/**
 * A reference's "contact no. and/or e-mail": one or more phone numbers or e-mail addresses,
 * separated by "/", ",", ";", "and" or "or".
 */
export function isContact(value: string): boolean {
  if (isNA(value)) return true;
  const parts = value
    .split(/\s*(?:[/,;]|\band\b|\bor\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 && parts.every((s) => isEmail(s) || isMobile(s) || isTelephone(s));
}
