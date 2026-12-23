import { sortWorkByDate, workStarted, type WorkEntry } from '@/forms/work';
import type { WesVersionId } from '@/forms/versions';
import type { Profile } from '@/model/profile';
import { filled } from './validate/rules';

export type WesEntry = Profile['wes']['entries'][number];

/** A job on the Work Experience Sheet: the PDS work entry and its WES details. */
export interface WesRow {
  work: WorkEntry;
  entry: WesEntry;
}

export function emptyWesEntry(id: string, workId: string): WesEntry {
  return {
    id,
    workId,
    include: true,
    officeUnit: '',
    supervisor: '',
    agencyLocation: '',
    accomplishments: [],
    duties: [],
  };
}

/** Jobs to offer on the WES, most recent first as the sheet's instructions ask. */
export function wesJobs(p: Profile): WorkEntry[] {
  return p.work.na ? [] : sortWorkByDate(p.work.items.filter(workStarted));
}

/** The jobs the applicant included, most recent first. Details of removed jobs are ignored. */
export function wesRows(p: Profile): WesRow[] {
  return wesJobs(p).flatMap((work) => {
    const entry = p.wes.entries.find((e) => e.workId === work.id);
    return entry?.include ? [{ work, entry }] : [];
  });
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * A date as the sheet's samples write it: "11 February 2011" on Annex H-2 (2025 ORAOHRA) and
 * "February 11, 2011" on the 2017 attachment. Exports keep the official English.
 */
export function wesDate(iso: string, version: WesVersionId): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return '';
  const month = MONTHS[Number(m[2]) - 1];
  const day = Number(m[3]);
  return version === 'wes-2017' ? `${month} ${day}, ${m[1]}` : `${day} ${month} ${m[1]}`;
}

/** Start and finish dates, with "Present" for the current job. */
export function wesDuration(work: WorkEntry, version: WesVersionId): string {
  const from = wesDate(work.from, version);
  const to = work.present ? 'Present' : wesDate(work.to, version);
  return [from, to].filter(Boolean).join(' – ');
}

/** "JUAN S. DELA CRUZ JR." style printed name: first, middle, surname, extension. */
export function applicantName(p: Profile): string {
  const { firstName, middleName, surname, nameExtension } = p.personal.name;
  return [firstName, middleName, surname, nameExtension]
    .filter(filled)
    .map((s) => s.trim())
    .join(' ')
    .toUpperCase();
}

/** Text lines of one entry on the sheet: what the PDF, the preview and Word all print. */
export interface WesSheetEntry {
  duration: string;
  position: string;
  officeUnit: string;
  supervisor: string;
  agency: string;
  accomplishments: string[];
  duties: string[];
}

export const WES_NA = 'N/A';

const orNa = (s: string) => (filled(s) ? s.trim() : WES_NA);
/** Blank bullets are not printed. */
const bullets = (list: string[]) => list.filter(filled).map((s) => s.trim());

export function wesSheetEntries(p: Profile): WesSheetEntry[] {
  return wesRows(p).map(({ work, entry }) => ({
    duration: wesDuration(work, p.meta.wesVersion),
    position: work.positionTitle.trim(),
    officeUnit: orNa(entry.officeUnit),
    supervisor: orNa(entry.supervisor),
    agency: [work.agency, entry.agencyLocation]
      .filter(filled)
      .map((s) => s.trim())
      .join(', '),
    accomplishments: bullets(entry.accomplishments),
    duties: bullets(entry.duties),
  }));
}

/** Fixed wording of the official sheet. */
export const WES_TEXT = {
  attachment: 'Attachment to CS Form No. 212',
  title: 'WORK EXPERIENCE SHEET',
  instructionsLabel: 'Instructions:',
  instructions: [
    '1. Include only the work experiences relevant to the position being applied to.',
    '2. The duration should include start and finish dates, if known, month in abbreviated form, if known, and year in full. For the current position, use the word Present, e.g., 1998-Present. Work experience should be listed from most recent first.',
  ],
  target: 'If applying to:',
  duration: 'Duration:',
  position: 'Position:',
  officeUnit: 'Name of Office/Unit:',
  supervisor: 'Immediate Supervisor:',
  agency: 'Name of Agency/Organization and Location:',
  accomplishments: 'List of Accomplishments and Contributions (if any):',
  duties: 'Summary of Actual Duties:',
  signature: '(Signature over Printed Name of Employee/Applicant)',
  date: 'Date:',
} as const;
