import type { Profile } from '@/model/profile';
import type { PdsVersionId } from './versions';

/** Section I rules that differ between form versions (checked against the official templates). */

export type IdField = keyof Profile['personal']['ids'];

export interface IdFieldInfo {
  field: IdField;
  /** Item number printed on the form. */
  item: string;
  /** Example of the usual layout, shown as a placeholder. */
  example: string;
  /** Only digits (and dashes) are expected, so phones show the number pad. */
  numeric: boolean;
}

const ID: Record<IdField, Omit<IdFieldInfo, 'item'>> = {
  umid: { field: 'umid', example: '0000-0000000-0', numeric: true },
  gsis: { field: 'gsis', example: '00000000000', numeric: true },
  pagibig: { field: 'pagibig', example: '0000-0000-0000', numeric: true },
  philhealth: { field: 'philhealth', example: '00-000000000-0', numeric: true },
  sss: { field: 'sss', example: '00-0000000-0', numeric: true },
  philsys: { field: 'philsys', example: '0000-0000-0000-0000', numeric: true },
  tin: { field: 'tin', example: '000-000-000-000', numeric: true },
  agencyEmployeeNo: { field: 'agencyEmployeeNo', example: '', numeric: false },
};

/**
 * Government ID fields in form order. 2017 has GSIS (10) and SSS (13); 2025 and 2026 replaced them
 * with UMID (10) and the PhilSys Number (13). Hidden fields keep their data for other versions.
 */
export function personalIdFields(version: PdsVersionId): IdFieldInfo[] {
  const order: IdField[] =
    version === 'pds-2017'
      ? ['gsis', 'pagibig', 'philhealth', 'sss', 'tin', 'agencyEmployeeNo']
      : ['umid', 'pagibig', 'philhealth', 'philsys', 'tin', 'agencyEmployeeNo'];
  return order.map((field, i) => ({ ...ID[field], item: String(10 + i) }));
}

/** 2017 prints "SEX"; 2025 and 2026 print "SEX AT BIRTH". */
export function sexLabelKey(version: PdsVersionId): 'personal.sex' | 'personal.sexAtBirth' {
  return version === 'pds-2017' ? 'personal.sex' : 'personal.sexAtBirth';
}

/** A height typed in centimeters ("165"), in meters. `null` when it does not look like one. */
export const metersFromCm = (height: number | null): number | null =>
  height !== null && height >= 50 && height <= 250 ? height / 100 : null;

/** Stored as plain ASCII; shown with a proper minus sign. */
export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export const bloodTypeLabel = (value: string) => value.replace('-', '−');
