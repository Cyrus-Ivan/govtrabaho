import { personalIdFields } from '@/forms/personal';
import { filled } from '@/forms/validate/rules';
import type { Address } from '@/model/profile';
import type { RenderContext } from '../context';
import { on } from '../target';

/**
 * Section I on page 1 (C1), checked against the official workbooks; the same cells in all three
 * versions (only labels differ).
 */
const besideLabel = (ref: string) => on.C1(ref, { h: 'right', v: 'bottom', fontFrom: 'D10' });

export const PERSONAL = {
  surname: on.C1('D10:N10'),
  firstName: on.C1('D11:K11'),
  /** Shares its cell with the printed label, so the value goes bottom right. */
  nameExtension: besideLabel('L11:N11'),
  middleName: on.C1('D12:N12'),
  birthDate: on.C1('D13:F14'),
  birthPlace: on.C1('D15:F15'),
  civilStatusOther: on.C1('E20:F21'),
  heightM: on.C1('D22:F23'),
  weightKg: on.C1('D24:F24'),
  bloodType: on.C1('D25:F26'),
  /** Items 10–15 in form order; which ID fills each depends on the version. */
  idRows: ['D27:F28', 'D29:F30', 'D31:F31', 'D32:F32', 'D33:F33', 'D34:F34'].map((r) => on.C1(r)),
  residential: {
    houseBlockLot: on.C1('I17:K17'),
    street: on.C1('L17:N17'),
    subdivision: on.C1('I19:K20'),
    barangay: on.C1('L19:N20'),
    cityMunicipality: on.C1('I22:K22'),
    province: on.C1('L22:N22'),
    zipCode: on.C1('I24:N24'),
  },
  permanent: {
    houseBlockLot: on.C1('I25:K25'),
    street: on.C1('L25:N25'),
    subdivision: on.C1('I27:K27'),
    barangay: on.C1('L27:N27'),
    // I29/L29 are unstyled in the official templates (Arial 10 italic, left); print them like
    // every other address line.
    cityMunicipality: on.C1('I29:K29', { h: 'center', fontFrom: 'I22' }),
    province: on.C1('L29:N29', { h: 'center', fontFrom: 'L22' }),
    zipCode: on.C1('I31:N31'),
  },
  telephone: on.C1('I32:N32'),
  mobile: on.C1('I33:N33'),
  email: on.C1('I34:N34'),
} as const;

/** Tick boxes on page 1, by their printed label (labels are unique on C1). */
export const PERSONAL_BOXES = {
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

/** The dual-citizenship country is chosen in a dropdown control (the only one on C1). */
const COUNTRY_DROPDOWN_INDEX = 0;

export function renderPersonal(ctx: RenderContext) {
  const { put, putOrNa, tick } = ctx;
  const x = ctx.profile.personal;
  const started =
    filled(x.name.surname) || filled(x.name.firstName) || filled(x.birthDate) || !!x.sexAtBirth;

  put(PERSONAL.surname, x.name.surname);
  put(PERSONAL.firstName, x.name.firstName);
  putOrNa(PERSONAL.nameExtension, x.name.nameExtension, started);
  putOrNa(PERSONAL.middleName, x.name.middleName, started);
  put(PERSONAL.birthDate, ctx.date(x.birthDate));
  put(PERSONAL.birthPlace, x.birthPlace);
  if (x.sexAtBirth) tick('C1', PERSONAL_BOXES.sex[x.sexAtBirth]);
  if (x.civilStatus) tick('C1', PERSONAL_BOXES.civilStatus[x.civilStatus]);
  if (x.civilStatus === 'other') put(PERSONAL.civilStatusOther, x.civilStatusOther);
  put(PERSONAL.heightM, x.heightM === null ? '' : String(x.heightM));
  put(PERSONAL.weightKg, x.weightKg === null ? '' : String(x.weightKg));
  put(PERSONAL.bloodType, x.bloodType);
  personalIdFields(ctx.version).forEach((f, i) =>
    putOrNa(PERSONAL.idRows[i]!, x.ids[f.field], started),
  );

  if (x.citizenship.type) tick('C1', PERSONAL_BOXES.citizenship[x.citizenship.type]);
  if (x.citizenship.type === 'dual') {
    if (x.citizenship.dualBy) tick('C1', PERSONAL_BOXES.dualBy[x.citizenship.dualBy]);
    const drop = ctx.page('C1')?.dropdowns[COUNTRY_DROPDOWN_INDEX];
    if (drop) ctx.putAt('C1', drop, x.citizenship.country, 'D15', 'country');
  }

  const address = (map: typeof PERSONAL.residential, a: Address) => {
    const begun = Object.values(a).some(filled);
    putOrNa(map.houseBlockLot, a.houseBlockLot, begun);
    putOrNa(map.street, a.street, begun);
    putOrNa(map.subdivision, a.subdivision, begun);
    put(map.barangay, a.barangay);
    put(map.cityMunicipality, a.cityMunicipality);
    put(map.province, a.province);
    put(map.zipCode, a.zipCode);
  };
  address(PERSONAL.residential, x.residentialAddress);
  address(
    PERSONAL.permanent,
    x.permanentSameAsResidential ? x.residentialAddress : x.permanentAddress,
  );
  putOrNa(PERSONAL.telephone, x.telephone, started);
  put(PERSONAL.mobile, x.mobile);
  putOrNa(PERSONAL.email, x.email, started);
}
