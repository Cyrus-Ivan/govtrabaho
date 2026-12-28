import { DEFAULT_PDS_VERSION } from '@/forms/versions';
import { LABEL_MAX, PROFILE_SCHEMA_VERSION, QUESTION_IDS } from './constants';
import { DEFAULT_PAPER } from './paper';
import type { Address, PersonName, Profile } from './schema';

export type { Address, EducationEntry, PersonName, Profile, WorkEntry } from './schema';
export { PROFILE_SCHEMA_VERSION, QUESTION_IDS, type QuestionId } from './constants';

/** Profile factories and helpers. Zod-free so they can run on the first paint. */

const emptyName = (): PersonName => ({
  surname: '',
  firstName: '',
  middleName: '',
  nameExtension: '',
});
const emptyAddress = (): Address => ({
  houseBlockLot: '',
  street: '',
  subdivision: '',
  barangay: '',
  cityMunicipality: '',
  province: '',
  zipCode: '',
});

/** A document name that fits in storage. File names can be longer than a document name may be. */
export function clampLabel(label: string): string {
  const trimmed = label.trim();
  if (trimmed.length <= LABEL_MAX) return trimmed;
  // Do not cut an emoji or other surrogate pair in half.
  return trimmed
    .slice(0, LABEL_MAX)
    .replace(/[\uD800-\uDBFF]$/, '')
    .trim();
}

export function newId(): string {
  return crypto.randomUUID();
}

/** A fresh, empty profile with defaults (PDS 2026, Long paper). */
export function createEmptyProfile(now: Date = new Date()): Profile {
  const ts = now.toISOString();
  return {
    id: newId(),
    schemaVersion: PROFILE_SCHEMA_VERSION,
    meta: {
      label: '',
      createdAt: ts,
      updatedAt: ts,
      pdsVersion: DEFAULT_PDS_VERSION,
      wesVersion: 'wes-2025',
      paper: structuredClone(DEFAULT_PAPER),
      uppercase: true,
    },
    personal: {
      name: emptyName(),
      birthDate: '',
      birthPlace: '',
      sexAtBirth: null,
      civilStatus: null,
      civilStatusOther: '',
      heightM: null,
      weightKg: null,
      bloodType: '',
      ids: {
        umid: '',
        gsis: '',
        sss: '',
        pagibig: '',
        philhealth: '',
        philsys: '',
        tin: '',
        agencyEmployeeNo: '',
      },
      citizenship: { type: null, dualBy: null, country: '' },
      residentialAddress: emptyAddress(),
      permanentSameAsResidential: false,
      permanentAddress: emptyAddress(),
      telephone: '',
      mobile: '',
      email: '',
    },
    family: {
      spouse: {
        na: false,
        name: emptyName(),
        occupation: '',
        employer: '',
        businessAddress: '',
        telephone: '',
      },
      father: emptyName(),
      mother: emptyName(),
      children: { na: false, items: [] },
    },
    education: [],
    eligibility: { na: false, items: [] },
    work: { na: false, items: [] },
    voluntary: { na: false, items: [] },
    learning: { na: false, items: [] },
    other: {
      skills: [],
      distinctions: [],
      memberships: [],
      na: { skills: false, distinctions: false, memberships: false },
    },
    questions: Object.fromEntries(
      QUESTION_IDS.map((q) => [q, { answer: null, details: '' }]),
    ) as Profile['questions'],
    references: [
      { name: '', address: '', contact: '' },
      { name: '', address: '', contact: '' },
      { name: '', address: '', contact: '' },
    ],
    declaration: {
      governmentId: { type: '', number: '', issuedDate: '', issuedPlace: '' },
      photoAssetId: null,
      signatureAssetId: null,
      dateAccomplished: '',
    },
    wes: { targetPosition: '', entries: [] },
  };
}

/** Human-friendly label: the user's label, else "SURNAME, First", else a fallback. */
export function profileDisplayName(p: Profile, fallback = 'Untitled PDS'): string {
  if (p.meta.label.trim()) return p.meta.label.trim();
  const { surname, firstName } = p.personal.name;
  const s = surname.trim();
  const f = firstName.trim();
  if (s && f) return `${s.toUpperCase()}, ${f}`;
  return s || f || fallback;
}
