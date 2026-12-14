import type { IssueCode } from './types';

/**
 * Abbreviation detector (plan FR-1.8). The PDS says "DO NOT ABBREVIATE": school, agency, and
 * sponsor names must be written in full. This flags common abbreviations as a warning, with the
 * full name to use. It is advice only: the user may know better.
 */

/** Acronyms matched as whole words, case-sensitive (so ordinary words are not caught). */
const ACRONYMS: Record<string, string> = {
  AFP: 'Armed Forces of the Philippines',
  BFP: 'Bureau of Fire Protection',
  BIR: 'Bureau of Internal Revenue',
  BJMP: 'Bureau of Jail Management and Penology',
  CHED: 'Commission on Higher Education',
  CSC: 'Civil Service Commission',
  DA: 'Department of Agriculture',
  DAR: 'Department of Agrarian Reform',
  DBM: 'Department of Budget and Management',
  DENR: 'Department of Environment and Natural Resources',
  DepEd: 'Department of Education',
  DEPED: 'Department of Education',
  DFA: 'Department of Foreign Affairs',
  DICT: 'Department of Information and Communications Technology',
  DILG: 'Department of the Interior and Local Government',
  DLSU: 'De La Salle University',
  DOF: 'Department of Finance',
  DOH: 'Department of Health',
  DOJ: 'Department of Justice',
  DOLE: 'Department of Labor and Employment',
  DOST: 'Department of Science and Technology',
  DOTr: 'Department of Transportation',
  DPWH: 'Department of Public Works and Highways',
  DSWD: 'Department of Social Welfare and Development',
  DTI: 'Department of Trade and Industry',
  GSIS: 'Government Service Insurance System',
  LGU: 'Local Government Unit',
  NHS: 'National High School',
  PLM: 'Pamantasan ng Lungsod ng Maynila',
  PNP: 'Philippine National Police',
  PNU: 'Philippine Normal University',
  PUP: 'Polytechnic University of the Philippines',
  SSS: 'Social Security System',
  TESDA: 'Technical Education and Skills Development Authority',
  UP: 'University of the Philippines',
  UST: 'University of Santo Tomas',
};

/** Shortened words, matched case-insensitively with their trailing period. */
const SHORT_WORDS: Record<string, string> = {
  'brgy.': 'Barangay',
  'coll.': 'College',
  'dept.': 'Department',
  'elem.': 'Elementary',
  'gov’t': 'Government',
  "gov't": 'Government',
  'mem.': 'Memorial',
  'nat’l': 'National',
  "nat'l": 'National',
  'natl.': 'National',
  'sch.': 'School',
  'univ.': 'University',
};

/** Abbreviations found in a name, each with the full form to use (in order of appearance). */
export function findAbbreviations(text: string): Array<{ found: string; full: string }> {
  const out: Array<{ found: string; full: string; at: number }> = [];
  for (const m of text.matchAll(/[A-Za-z][A-Za-z.'’]*/g)) {
    const token = m[0];
    const bare = token.replace(/\.+$/, '');
    const full = ACRONYMS[bare] ?? SHORT_WORDS[token.toLowerCase()];
    if (full && !out.some((o) => o.found === token)) out.push({ found: token, full, at: m.index! });
  }
  return out.map(({ found, full }) => ({ found, full }));
}

/** Adds one warning for the field if its value contains abbreviations. */
export function abbreviationWarnings(
  text: string,
  path: string,
  warning: (path: string, code: IssueCode, params?: Record<string, string>) => void,
) {
  const found = findAbbreviations(text);
  if (found.length)
    warning(path, 'abbreviation', {
      list: found.map((f) => `${f.found} → ${f.full}`).join('; '),
    });
}
