import { wesRows } from '@/forms/wes';
import type { Profile } from '@/model/profile';
import { abbreviationWarnings } from './abbreviations';
import { filled, issueCollector } from './rules';
import type { Issue } from './types';

export type WesIssueCode =
  'wesTarget' | 'wesOffice' | 'wesSupervisor' | 'wesLocation' | 'wesDuties';

/**
 * Work Experience Sheet checks, for the jobs included on the sheet. Only the summary of duties is
 * required; the sheet's other lines print N/A when blank, and accomplishments are "if any".
 */
export function validateWes(p: Profile): Issue[] {
  const { issues, error, warning } = issueCollector('wes');
  const rows = wesRows(p);
  if (rows.length === 0) return issues;

  if (!filled(p.wes.targetPosition)) warning('targetPosition', 'wesTarget');
  for (const { entry } of rows) {
    const at = (field: string) => `${entry.id}.${field}`;
    if (!filled(entry.officeUnit)) warning(at('officeUnit'), 'wesOffice');
    abbreviationWarnings(entry.officeUnit, at('officeUnit'), warning);
    if (!filled(entry.supervisor)) warning(at('supervisor'), 'wesSupervisor');
    if (!filled(entry.agencyLocation)) warning(at('agencyLocation'), 'wesLocation');
    abbreviationWarnings(entry.agencyLocation, at('agencyLocation'), warning);
    if (!entry.duties.some(filled)) error(at('duties'), 'wesDuties');
  }
  return issues;
}
