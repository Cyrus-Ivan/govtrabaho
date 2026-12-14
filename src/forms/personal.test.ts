import { personalIdFields, sexLabelKey } from './personal';

describe('Section I version rules', () => {
  it('uses GSIS and SSS in 2017', () => {
    expect(personalIdFields('pds-2017').map((f) => [f.item, f.field])).toEqual([
      ['10', 'gsis'],
      ['11', 'pagibig'],
      ['12', 'philhealth'],
      ['13', 'sss'],
      ['14', 'tin'],
      ['15', 'agencyEmployeeNo'],
    ]);
    expect(sexLabelKey('pds-2017')).toBe('personal.sex');
  });

  it.each(['pds-2025', 'pds-2026'] as const)('uses UMID and PhilSys in %s', (v) => {
    expect(personalIdFields(v).map((f) => f.field)).toEqual([
      'umid',
      'pagibig',
      'philhealth',
      'philsys',
      'tin',
      'agencyEmployeeNo',
    ]);
    expect(sexLabelKey(v)).toBe('personal.sexAtBirth');
  });
});
