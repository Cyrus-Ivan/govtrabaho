import layout2017 from '@/forms/layouts/pds-2017.json';
import layout2026 from '@/forms/layouts/pds-2026.json';
import type { Layout } from '@/forms/layouts/types';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { NA, rangeRect, toRenderModel } from './model';

const L2026 = layout2026 as Layout;
const L2017 = layout2017 as Layout;

function model(edit: (p: Profile) => void, layout = L2026, uppercase = false) {
  const p = createEmptyProfile();
  edit(p);
  p.meta.pdsVersion = layout === L2017 ? 'pds-2017' : 'pds-2026';
  return toRenderModel(p, layout, { uppercase });
}
const valuesOf = (m: ReturnType<typeof model>) =>
  Object.fromEntries(m.pages[0]!.values.map((v) => [v.ref, v.text]));
const checkedLabels = (m: ReturnType<typeof model>, layout = L2026) =>
  m.pages[0]!.checked.map((id) => layout.pages[0]!.checkboxes.find((b) => b.id === id)!.label);

describe('rangeRect', () => {
  it('covers merged and spilled ranges', () => {
    const c1 = L2026.pages[0]!;
    const d10 = c1.cells.find((c) => c.ref === 'D10')!;
    const r = rangeRect(c1, 'D10:N10');
    for (const k of ['x', 'y', 'w', 'h'] as const) expect(r[k]).toBeCloseTo(d10[k], 1);
    const d11 = rangeRect(c1, 'D11:K11');
    const l11 = c1.cells.find((c) => c.ref === 'L11')!;
    expect(d11.x + d11.w).toBeCloseTo(l11.x);
  });
});

describe('toRenderModel', () => {
  it('prints nothing for an empty profile', () => {
    const m = model(() => {});
    expect(m.pages.map((p) => p.values.length + p.checked.length)).toEqual([0, 0, 0, 0]);
  });

  it('places Section I values and formats the date per version', () => {
    const edit = (p: Profile) => {
      p.personal.name = {
        surname: 'Dela Cruz',
        firstName: 'Juan',
        middleName: '',
        nameExtension: '',
      };
      p.personal.birthDate = '1990-03-07';
      p.personal.heightM = 1.65;
      p.personal.residentialAddress.barangay = 'Bagong Pag-asa';
      p.personal.permanentSameAsResidential = true;
    };
    const v = valuesOf(model(edit));
    expect(v).toMatchObject({
      'D10:N10': 'Dela Cruz',
      'D11:K11': 'Juan',
      'D13:F14': '07/03/1990',
      'D22:F23': '1.65',
      'L19:N20': 'Bagong Pag-asa',
      'L27:N27': 'Bagong Pag-asa', // permanent = residential
      'D12:N12': NA, // blank middle name once started
      'L11:N11': NA,
    });
    expect(valuesOf(model(edit, L2017))['D13:F14']).toBe('03/07/1990');
  });

  it('puts the version’s IDs in rows 10–15', () => {
    const edit = (p: Profile) => {
      p.personal.name.surname = 'X';
      p.personal.ids = { ...p.personal.ids, umid: 'U1', gsis: 'G1', philsys: 'P1', sss: 'S1' };
    };
    const v26 = valuesOf(model(edit));
    expect([v26['D27:F28'], v26['D32:F32'], v26['D29:F30']]).toEqual(['U1', 'P1', NA]);
    const v17 = valuesOf(model(edit, L2017));
    expect([v17['D27:F28'], v17['D32:F32']]).toEqual(['G1', 'S1']);
  });

  it('ticks sex, civil status and citizenship boxes and prints the country', () => {
    const m = model((p) => {
      p.personal.sexAtBirth = 'female';
      p.personal.civilStatus = 'other';
      p.personal.civilStatusOther = 'Annulled';
      p.personal.citizenship = { type: 'dual', dualBy: 'naturalization', country: 'Japan' };
    });
    expect(checkedLabels(m).sort()).toEqual(
      ['Dual Citizenship', 'Female', 'Other/s:', 'by naturalization'].sort(),
    );
    expect(valuesOf(m)).toMatchObject({ 'E20:F21': 'Annulled', country: 'Japan' });
  });

  it('writes N/A for a spouse and children marked not applicable', () => {
    const v = valuesOf(
      model((p) => {
        p.family.spouse.na = true;
        p.family.children.na = true;
      }),
    );
    expect(v).toMatchObject({
      'D36:H36': NA,
      'D39:H39': NA,
      'I37:L37': NA,
      'M37:N37': NA,
    });
  });

  it('fills children rows 37–48 and notes the overflow', () => {
    const m = model((p) => {
      p.family.children.items = Array.from({ length: 14 }, (_, i) => ({
        id: `c${i}`,
        fullName: `Child ${i + 1}`,
        birthDate: '2015-01-02',
      }));
    });
    const v = valuesOf(m);
    expect(v['I37:L37']).toBe('Child 1');
    expect(v['I48:L48']).toBe('Child 12');
    expect(v['M48:N48']).toBe('02/01/2015');
    expect(Object.values(v)).not.toContain('Child 13');
    expect(m.notes).toEqual([{ code: 'childrenOverflow', params: { count: 14, rows: 12 } }]);
  });

  it('fills one row per education level, N/A for empty levels, and notes extra schools', () => {
    const m = model((p) => {
      p.education = [
        {
          id: 'e',
          level: 'elementary',
          school: 'Rizal Elementary School',
          degree: 'PRIMARY EDUCATION',
          fromYear: '1996',
          toYear: '2002',
          highestLevelUnits: '',
          yearGraduated: '2002',
          honors: '',
        },
        {
          id: 'c1',
          level: 'college',
          school: 'University of the Philippines',
          degree: 'BS PSYCHOLOGY',
          fromYear: '2008',
          toYear: '2010',
          highestLevelUnits: '72 units',
          yearGraduated: '',
          honors: '',
        },
        {
          id: 'c2',
          level: 'college',
          school: 'Ateneo de Manila University',
          degree: 'AB ECONOMICS',
          fromYear: '2010',
          toYear: '2013',
          highestLevelUnits: '',
          yearGraduated: '2013',
          honors: 'Cum Laude',
        },
      ];
    });
    const v = valuesOf(m);
    expect(v).toMatchObject({
      'D54:F54': 'Rizal Elementary School',
      'G54:I54': 'PRIMARY EDUCATION',
      J54: '1996',
      K54: '2002',
      L54: NA,
      M54: '2002',
      N54: NA,
      'D55:F55': NA, // secondary empty
      'D57:F57': 'University of the Philippines',
      L57: '72 units',
      M57: NA,
      'D58:F58': NA,
    });
    expect(Object.values(v)).not.toContain('Ateneo de Manila University');
    expect(m.notes).toContainEqual({
      code: 'educationOverflow',
      params: { count: 2 },
      labels: { level: 'education.level_college' },
    });
  });

  it('leaves both outcome cells blank when neither is given', () => {
    const v = valuesOf(
      model((p) => {
        p.education = [
          {
            id: 'c',
            level: 'college',
            school: 'UP',
            degree: '',
            fromYear: '',
            toYear: '',
            highestLevelUnits: '',
            yearGraduated: '',
            honors: '',
          },
        ];
      }),
    );
    expect(v['L57']).toBeUndefined();
    expect(v['M57']).toBeUndefined();
  });

  it('can write everything in capital letters', () => {
    const v = valuesOf(model((p) => void (p.personal.name.surname = 'Dela Cruz'), L2026, true));
    expect(v['D10:N10']).toBe('DELA CRUZ');
  });
});
