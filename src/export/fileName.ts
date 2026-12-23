import { VERSION_INFO } from '@/forms/versions';
import type { Profile } from '@/model/profile';
import { fileBaseName, suggestFileName } from '@/session/fileSystem';

/**
 * The document's name when it has one ("PDS for DOH.pdf"); otherwise the applicant's name with the
 * form version, "PDS-2026_DELA-CRUZ_Juan.pdf" (plan FR-5.2).
 */
export function exportFileName(
  profile: Profile,
  doc: ExportDoc = 'pds',
  extension = 'pdf',
): string {
  const suffix = { pds: '', wes: ' (WES)', both: ' (PDS and WES)' }[doc];
  if (profile.meta.label.trim()) return `${fileBaseName(profile)}${suffix}.${extension}`;
  const base = suggestFileName(profile.personal.name.surname, profile.personal.name.firstName);
  const year = VERSION_INFO[profile.meta.pdsVersion].shortLabel;
  const wesYear = profile.meta.wesVersion.replace('wes-', '');
  const prefix = { pds: `PDS-${year}`, wes: `WES-${wesYear}`, both: `PDS-WES-${year}` }[doc];
  return base.replace(/^PDS/, prefix).replace(/\.[^.]+$/, `.${extension}`);
}

/** Which form a file holds. */
export type ExportDoc = 'pds' | 'wes' | 'both';
