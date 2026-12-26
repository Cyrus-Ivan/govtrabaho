import { createEmptyProfile, type Profile } from '@/model/profile';
import { validatePersonal } from './personal';

const TODAY = '2026-12-14';
function check(edit: (p: Profile['personal']) => void) {
  const p = createEmptyProfile();
  edit(p.personal);
  return validatePersonal(p, TODAY).map((i) => `${i.path}:${i.code}`);
}

describe('validatePersonal', () => {
  it('reports nothing for an empty draft', () => {
    expect(check(() => {})).toEqual([]);
  });

  it('accepts a complete, well-formed section', () => {
    expect(
      check((x) => {
        x.birthDate = '1990-03-07';
        x.heightM = 1.65;
        x.weightKg = 58;
        x.civilStatus = 'single';
        x.citizenship = { type: 'dual', dualBy: 'birth', country: 'Japan' };
        x.ids.philsys = '1234-5678-9012-3456';
        x.ids.tin = '123-456-789-000';
        x.residentialAddress.zipCode = '1100';
        x.mobile = '0917 123 4567';
        x.telephone = '(02) 8123 4567';
        x.email = 'juan@example.com';
      }),
    ).toEqual([]);
    expect(check((x) => void (x.mobile = '+639171234567'))).toEqual([]);
    expect(check((x) => void (x.ids.tin = '123456789'))).toEqual([]);
  });

  it('accepts N/A, long TINs and details from abroad', () => {
    expect(
      check((x) => {
        x.ids.philsys = 'N/A';
        x.ids.tin = 'n/a';
        x.residentialAddress.zipCode = 'N/A';
        x.mobile = 'N/A';
        x.telephone = 'NA';
        x.email = 'N/A';
      }),
    ).toEqual([]);
    expect(check((x) => void (x.ids.tin = '123-456-789-00000'))).toEqual([]);
    expect(check((x) => void (x.mobile = '+971 50 123 4567'))).toEqual([]);
    expect(check((x) => void (x.residentialAddress.zipCode = '94103'))).toEqual([
      'personal.residentialAddress.zipCode:zipForeign',
    ]);
  });

  it('questions values that are probably slips', () => {
    expect(check((x) => void (x.birthDate = '1026-03-07'))).toEqual([
      'personal.birthDate:dateTooOld',
    ]);
    expect(check((x) => void (x.birthDate = '2020-03-07'))).toEqual(['personal.birthDate:ageLow']);
    expect(check((x) => void (x.name.firstName = 'Juan'))).toEqual([
      'personal.name.surname:surnameMissing',
    ]);
    expect(check((x) => void (x.name.surname = 'Cruz'))).toEqual([
      'personal.name.firstName:firstNameMissing',
    ]);
  });

  it('flags formats and ranges', () => {
    expect(
      check((x) => {
        x.birthDate = '2027-01-01';
        x.heightM = 165;
        x.weightKg = 0.5;
        x.ids.philsys = '1234';
        x.ids.tin = '12345';
        x.residentialAddress.zipCode = '11';
        x.mobile = '9171234567';
        x.telephone = 'call me';
        x.email = 'juan@';
      }),
    ).toEqual([
      'personal.birthDate:dateFuture',
      'personal.heightM:heightRange',
      'personal.weightKg:weightRange',
      'personal.ids.philsys:digits16',
      'personal.ids.tin:tinFormat',
      'personal.residentialAddress.zipCode:zipFormat',
      'personal.mobile:mobileFormat',
      'personal.telephone:telephoneFormat',
      'personal.email:emailFormat',
    ]);
  });

  it('needs details for "other" civil status and dual citizenship', () => {
    expect(check((x) => void (x.civilStatus = 'other'))).toEqual([
      'personal.civilStatusOther:civilStatusOther',
    ]);
    expect(check((x) => void (x.citizenship.type = 'dual'))).toEqual([
      'personal.citizenship.dualBy:dualBy',
      'personal.citizenship.country:dualCountry',
    ]);
  });

  it('skips the permanent address when it is the same as residential', () => {
    expect(
      check((x) => {
        x.permanentAddress.zipCode = 'x';
        x.permanentSameAsResidential = true;
      }),
    ).toEqual([]);
  });
});
