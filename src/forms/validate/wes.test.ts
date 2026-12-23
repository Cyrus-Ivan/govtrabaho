import { sampleProfile } from '@/test/sampleProfile';
import { validateWes } from './wes';

const codes = (p: ReturnType<typeof sampleProfile>) => validateWes(p).map((i) => i.code);

describe('validateWes', () => {
  it('accepts a complete sheet', () => {
    expect(validateWes(sampleProfile())).toEqual([]);
  });

  it('has nothing to check when no job is included', () => {
    const p = sampleProfile();
    p.wes.entries[0]!.include = false;
    p.wes.targetPosition = '';
    expect(validateWes(p)).toEqual([]);
  });

  it('requires duties and warns about the lines that would print N/A', () => {
    const p = sampleProfile();
    Object.assign(p.wes.entries[0]!, {
      duties: ['  '],
      officeUnit: '',
      supervisor: '',
      agencyLocation: '',
    });
    p.wes.targetPosition = '';
    const issues = validateWes(p);
    expect(issues.find((i) => i.code === 'wesDuties')).toMatchObject({
      path: 'wes.we1.duties',
      severity: 'error',
    });
    expect(codes(p)).toEqual(
      expect.arrayContaining(['wesTarget', 'wesOffice', 'wesSupervisor', 'wesLocation']),
    );
    expect(issues.filter((i) => i.severity === 'error')).toHaveLength(1);
  });

  it('warns about abbreviated office names', () => {
    const p = sampleProfile();
    p.wes.entries[0]!.officeUnit = 'DSWD';
    expect(codes(p)).toContain('abbreviation');
  });
});
