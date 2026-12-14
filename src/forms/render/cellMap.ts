import type { PdsVersionId } from '@/forms/versions';

/**
 * Where Sections I–II go on page 1 (sheet C1), checked against the official workbooks. The layout
 * is the same in all three versions for these items; only the labels differ (see layouts).
 * Later sections add their own maps when they are built.
 *
 * A target is a cell or range. Ranges cover cells a value spills across (Excel lets text flow
 * into empty neighbours), e.g. the first name from D11 to K11.
 */
export interface Target {
  sheet: 'C1' | 'C2' | 'C3' | 'C4';
  ref: string;
  /** Override the cell's alignment, e.g. for cells that also hold a printed label. */
  h?: 'left' | 'center' | 'right';
  v?: 'top' | 'center' | 'bottom';
  /** Use another cell's font (some input cells are styled tiny in the template). */
  fontFrom?: string;
}

const c1 = (ref: string, extra: Omit<Target, 'sheet' | 'ref'> = {}): Target => ({
  sheet: 'C1',
  ref,
  ...extra,
});
/** A value written in a cell that also holds its printed label (name extension). */
const besideLabel = (ref: string) => c1(ref, { h: 'right', v: 'bottom', fontFrom: 'D10' });

export const PERSONAL = {
  surname: c1('D10:N10'),
  firstName: c1('D11:K11'),
  nameExtension: besideLabel('L11:N11'),
  middleName: c1('D12:N12'),
  birthDate: c1('D13:F14'),
  birthPlace: c1('D15:F15'),
  civilStatusOther: c1('E20:F21'),
  heightM: c1('D22:F23'),
  weightKg: c1('D24:F24'),
  bloodType: c1('D25:F26'),
  /** Items 10–15 in form order; which ID fills each depends on the version. */
  idRows: [
    c1('D27:F28'),
    c1('D29:F30'),
    c1('D31:F31'),
    c1('D32:F32'),
    c1('D33:F33'),
    c1('D34:F34'),
  ],
  residential: {
    houseBlockLot: c1('I17:K17'),
    street: c1('L17:N17'),
    subdivision: c1('I19:K20'),
    barangay: c1('L19:N20'),
    cityMunicipality: c1('I22:K22'),
    province: c1('L22:N22'),
    zipCode: c1('I24:N24'),
  },
  permanent: {
    houseBlockLot: c1('I25:K25'),
    street: c1('L25:N25'),
    subdivision: c1('I27:K27'),
    barangay: c1('L27:N27'),
    cityMunicipality: c1('I29:K29'),
    province: c1('L29:N29'),
    zipCode: c1('I31:N31'),
  },
  telephone: c1('I32:N32'),
  mobile: c1('I33:N33'),
  email: c1('I34:N34'),
} as const;

export const FAMILY = {
  spouse: {
    surname: c1('D36:H36'),
    firstName: c1('D37:F37'),
    nameExtension: besideLabel('G37:H37'),
    middleName: c1('D38:H38'),
    occupation: c1('D39:H39'),
    employer: c1('D40:H40'),
    businessAddress: c1('D41:H41'),
    telephone: c1('D42:H42'),
  },
  father: {
    surname: c1('D43:H43'),
    firstName: c1('D44:F44'),
    nameExtension: besideLabel('G44:H44'),
    middleName: c1('D45:H45'),
  },
  mother: {
    surname: c1('D47:H47'),
    firstName: c1('D48:H48'),
    middleName: c1('D49:H49'),
  },
  /** Rows 37–48: name in I:L, date of birth in M:N. */
  childRow: (i: number) => ({
    name: c1(`I${37 + i}:L${37 + i}`, { fontFrom: 'M37' }),
    birthDate: c1(`M${37 + i}:N${37 + i}`),
  }),
} as const;

/** Section III: one row per level (C1 rows 54–58). */
export const EDUCATION = {
  row: (row: number) => ({
    school: c1(`D${row}:F${row}`),
    degree: c1(`G${row}:I${row}`),
    fromYear: c1(`J${row}`),
    toYear: c1(`K${row}`),
    highestLevelUnits: c1(`L${row}`),
    yearGraduated: c1(`M${row}`),
    honors: c1(`N${row}`),
  }),
} as const;

/** Tick boxes on page 1, by their printed label (labels are unique on C1). */
export const CHECKBOX_LABELS = {
  sex: { female: 'Female', male: 'Male' },
  civilStatus: {
    single: 'Single',
    married: 'Married',
    widowed: 'Widowed',
    separated: 'Separated',
    other: 'Other/s:',
  },
  citizenship: { filipino: 'Filipino', dual: 'Dual Citizenship' },
  dualBy: { birth: 'by birth', naturalization: 'by naturalization' },
} as const;

/** The dual-citizenship country is chosen in a dropdown control on C1 (the only one). */
export const COUNTRY_DROPDOWN_INDEX = 0;

/** Versions share this map today; kept as a function so a future template change has a home. */
export function cellMapFor(_version: PdsVersionId) {
  return { PERSONAL, FAMILY, EDUCATION, CHECKBOX_LABELS };
}
