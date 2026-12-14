import { createEmptyProfile } from '@/model/profile';
import { emptyVoluntary, type VoluntaryEntry } from './voluntary';
import { validateVoluntary } from './validate/voluntary';

const TODAY = '2026-12-14';
const entry = (id: string, extra: Partial<VoluntaryEntry> = {}): VoluntaryEntry => ({
  ...emptyVoluntary(id),
  ...extra,
});
const check = (items: VoluntaryEntry[], na = false) => {
  const p = createEmptyProfile();
  p.voluntary = { na, items };
  return validateVoluntary(p, TODAY).map((i) => `${i.path}:${i.code}:${i.severity}`);
};

describe('validateVoluntary', () => {
  it('reports nothing for empty or complete entries', () => {
    expect(check([entry('a')])).toEqual([]);
    expect(
      check([
        entry('a', {
          organization: 'Philippine Red Cross, Bonifacio Drive, Manila',
          from: '2020-01-01',
          to: '2020-01-01',
          hours: 12.5,
          position: 'Volunteer',
        }),
      ]),
    ).toEqual([]);
  });

  it('flags a missing organization, future and out-of-order dates, and zero hours', () => {
    expect(check([entry('a', { from: '2027-01-01', to: '2026-01-01', hours: 0 })])).toEqual([
      'voluntary.a.organization:voluntaryOrganization:error',
      'voluntary.a.from:dateFuture:error',
      'voluntary.a.to:dateOrder:error',
      'voluntary.a.hours:hoursPositive:error',
    ]);
    expect(
      check([entry('a', { organization: 'Gawad Kalinga', from: '2020-05-02', to: '2020-05-01' })]),
    ).toEqual(['voluntary.a.to:dateOrder:error']);
    expect(check([entry('a', { organization: 'Gawad Kalinga', to: '2030-01-01' })])).toEqual([
      'voluntary.a.to:dateFuture:error',
    ]);
  });

  it('warns about abbreviated organization names', () => {
    expect(check([entry('a', { organization: 'DSWD Brgy. Hall' })])).toEqual([
      'voluntary.a.organization:abbreviation:warning',
    ]);
  });

  it('checks nothing when marked not applicable', () => {
    expect(check([entry('a', { hours: 0 })], true)).toEqual([]);
  });
});
