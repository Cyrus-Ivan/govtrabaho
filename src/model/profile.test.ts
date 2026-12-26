import { clampLabel, createEmptyProfile, profileDisplayName, QUESTION_IDS } from './profile';
import { profileSchema } from './schema';

describe('profile model', () => {
  it('creates an empty profile that passes the storage schema', () => {
    const p = createEmptyProfile(new Date('2026-12-13T00:00:00Z'));
    expect(profileSchema.safeParse(p).success).toBe(true);
    expect(p.meta.pdsVersion).toBe('pds-2026');
    expect(p.meta.paper.size).toEqual({ preset: 'long' });
    expect(Object.keys(p.questions)).toEqual([...QUESTION_IDS]);
    expect(p.references).toHaveLength(3);
  });

  it('rejects malformed dates and unsupported versions', () => {
    const p = createEmptyProfile();
    expect(
      profileSchema.safeParse({ ...p, personal: { ...p.personal, birthDate: '13/12/1990' } })
        .success,
    ).toBe(false);
    expect(
      profileSchema.safeParse({ ...p, meta: { ...p.meta, pdsVersion: 'pds-2005' } }).success,
    ).toBe(false);
  });

  it('accepts ISO dates and keeps salary fields regardless of version', () => {
    const p = createEmptyProfile();
    p.personal.birthDate = '1990-03-15';
    p.meta.pdsVersion = 'pds-2025';
    p.work.items.push({
      id: 'w1',
      from: '2021-01-04',
      to: '',
      present: true,
      positionTitle: 'Administrative Officer V',
      agency: 'Department of Education',
      monthlySalary: 51357,
      salaryGradeStep: '18-2',
      appointmentStatus: 'Permanent',
      governmentService: true,
    });
    expect(profileSchema.parse(p).work.items[0]?.monthlySalary).toBe(51357);
  });

  it('builds a display name', () => {
    const p = createEmptyProfile();
    expect(profileDisplayName(p)).toBe('Untitled PDS');
    p.personal.name.surname = 'dela Cruz';
    p.personal.name.firstName = 'Juan';
    expect(profileDisplayName(p)).toBe('DELA CRUZ, Juan');
    p.meta.label = 'My 2026 PDS';
    expect(profileDisplayName(p)).toBe('My 2026 PDS');
  });
});

describe('clampLabel', () => {
  it('trims a name and shortens it to what storage accepts', () => {
    expect(clampLabel('  For DepEd ')).toBe('For DepEd');
    expect(clampLabel('a'.repeat(300))).toHaveLength(120);
    // An emoji on the limit is dropped, not cut in half.
    expect(clampLabel(`${'a'.repeat(119)}😀`)).toBe('a'.repeat(119));
  });
});
