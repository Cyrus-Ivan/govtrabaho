/** Supported form versions (plan §11). Revised 2005 is intentionally out of scope. */
export const PDS_VERSIONS = ['pds-2026', 'pds-2025', 'pds-2017'] as const;
export const WES_VERSIONS = ['wes-2025', 'wes-2017'] as const;

export type PdsVersionId = (typeof PDS_VERSIONS)[number];
export type WesVersionId = (typeof WES_VERSIONS)[number];

export type VersionStatus = 'current' | 'transition' | 'superseded';

export interface VersionInfo {
  id: PdsVersionId | WesVersionId;
  shortLabel: string;
  title: string;
  legalBasis: string;
  status: VersionStatus;
  dateFormat: 'dd/mm/yyyy' | 'mm/dd/yyyy';
  /** Default WES that pairs with this PDS. */
  wes?: WesVersionId;
}

export const VERSION_INFO: Record<PdsVersionId | WesVersionId, VersionInfo> = {
  'pds-2026': {
    id: 'pds-2026',
    shortLabel: '2026',
    title: 'CS Form No. 212, Revised 2026',
    legalBasis: 'CSC MC No. 05, s. 2026',
    status: 'current',
    dateFormat: 'dd/mm/yyyy',
    wes: 'wes-2025',
  },
  'pds-2025': {
    id: 'pds-2025',
    shortLabel: '2025',
    title: 'CS Form No. 212, Revised 2025',
    legalBasis: '2025 ORAOHRA, Annex H-1 (CSC MC No. 08, s. 2025)',
    status: 'transition',
    dateFormat: 'dd/mm/yyyy',
    wes: 'wes-2025',
  },
  'pds-2017': {
    id: 'pds-2017',
    shortLabel: '2017',
    title: 'CS Form No. 212, Revised 2017',
    legalBasis: '2017 ORAOHRA',
    status: 'superseded',
    dateFormat: 'mm/dd/yyyy',
    wes: 'wes-2017',
  },
  'wes-2025': {
    id: 'wes-2025',
    shortLabel: 'WES 2025',
    title: 'Work Experience Sheet (Annex H-2)',
    legalBasis: '2025 ORAOHRA, Annex H-2',
    status: 'current',
    dateFormat: 'dd/mm/yyyy',
  },
  'wes-2017': {
    id: 'wes-2017',
    shortLabel: 'WES 2017',
    title: 'Work Experience Sheet (Attachment to CS Form No. 212)',
    legalBasis: '2017 ORAOHRA',
    status: 'superseded',
    dateFormat: 'mm/dd/yyyy',
  },
};

export const DEFAULT_PDS_VERSION: PdsVersionId = 'pds-2026';
