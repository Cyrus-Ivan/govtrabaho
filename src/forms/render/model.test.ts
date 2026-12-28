import layout2017 from '@/forms/layouts/pds-2017.json';
import layout2025 from '@/forms/layouts/pds-2025.json';
import layout2026 from '@/forms/layouts/pds-2026.json';
import type { Layout } from '@/forms/layouts/types';
import type { PdsVersionId } from '@/forms/versions';
import { createEmptyProfile, QUESTION_IDS, type Profile, type WorkEntry } from '@/model/profile';
import { NA, rangeRect, toRenderModel } from './model';
import { questionBoxes } from './sections/questions';

const L2026 = layout2026 as Layout;
const L2025 = layout2025 as Layout;
const L2017 = layout2017 as Layout;
/** Every layout, for checks that hold in all versions. */
const LAYOUTS = [L2026, L2025, L2017];
const VERSIONED_LAYOUTS: Array<[PdsVersionId, Layout]> = [
  ['pds-2026', L2026],
  ['pds-2025', L2025],
  ['pds-2017', L2017],
];

function model(edit: (p: Profile) => void, layout = L2026, uppercase = false) {
  const p = createEmptyProfile();
  edit(p);
  p.meta.pdsVersion = VERSIONED_LAYOUTS.find(([, l]) => l === layout)![0];
  return toRenderModel(p, layout, { uppercase });
}
const valuesOf = (m: ReturnType<typeof model>, page = 0) =>
  Object.fromEntries(m.pages[page]!.values.map((v) => [v.ref, v.text]));
/** Page 3 (sheet C3). */
const page3 = (m: ReturnType<typeof model>) => valuesOf(m, 2);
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
    // The guide asks for N/A in every cell of a level that does not apply.
    for (const ref of ['G55:I55', 'J55', 'K55', 'L55', 'M55', 'N55']) expect(v[ref], ref).toBe(NA);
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

  it('fills voluntary work rows 6–12 in every version and notes the overflow', () => {
    for (const layout of LAYOUTS) {
      const m = model((p) => {
        p.voluntary.items = Array.from({ length: 8 }, (_, i) => ({
          id: `v${i}`,
          organization: `Organization ${i + 1}`,
          from: '2020-03-07',
          to: '2020-03-08',
          hours: i === 0 ? 12.5 : 8,
          position: 'Volunteer',
        }));
      }, layout);
      const v = page3(m);
      expect(v).toMatchObject({
        'A6:D6': 'Organization 1',
        G6: '12.5',
        'H6:K6': 'Volunteer',
        'A12:D12': 'Organization 7',
      });
      expect(v['E6']).toBe(layout === L2017 ? '03/07/2020' : '07/03/2020');
      expect(Object.values(v)).not.toContain('Organization 8');
      expect(m.notes).toEqual([
        { code: 'voluntaryOverflow', params: { count: 8, rows: 7 }, sheet: 'C3' },
      ]);
    }
  });

  it('writes N/A in the first voluntary work row when not applicable', () => {
    const v = page3(model((p) => void (p.voluntary.na = true)));
    expect(v).toEqual({ 'A6:D6': NA, E6: NA, F6: NA, G6: NA, 'H6:K6': NA });
  });

  it('fills L&D rows 18–38 (19–39 in 2017) and notes the overflow', () => {
    for (const layout of LAYOUTS) {
      const first = layout === L2017 ? 19 : 18;
      const last = first + 20;
      const m = model((p) => {
        p.learning.items = Array.from({ length: 22 }, (_, i) => ({
          id: `l${i}`,
          title: `Training ${i + 1}`,
          from: '2024-05-01',
          to: '2024-05-03',
          hours: 24,
          type: 'Technical',
          sponsor: 'Civil Service Commission',
        }));
      }, layout);
      const v = page3(m);
      expect(v).toMatchObject({
        [`A${first}:D${first}`]: 'Training 1',
        [`E${first}`]: layout === L2017 ? '05/01/2024' : '01/05/2024',
        [`F${first}`]: layout === L2017 ? '05/03/2024' : '03/05/2024',
        [`G${first}`]: '24',
        [`H${first}`]: 'Technical',
        [`I${first}:K${first}`]: 'Civil Service Commission',
        [`A${last}:D${last}`]: 'Training 21',
        // Rows whose A–D and I–K cells are not merged in the template.
        [`A${first + 12}:D${first + 12}`]: 'Training 13',
        [`I${first + 12}:K${first + 12}`]: 'Civil Service Commission',
      });
      expect(Object.values(v)).not.toContain('Training 22');
      expect(m.notes).toEqual([
        { code: 'learningOverflow', params: { count: 22, rows: 21 }, sheet: 'C3' },
      ]);
      const title = m.pages[2]!.values.find((x) => x.ref === `A${first + 1}:D${first + 1}`)!;
      expect(title.h_align).toBe('left');
    }
  });

  it('writes N/A in the first L&D row when not applicable', () => {
    const edit = (p: Profile) => void (p.learning.na = true);
    expect(page3(model(edit))).toEqual({
      'A18:D18': NA,
      E18: NA,
      F18: NA,
      G18: NA,
      H18: NA,
      'I18:K18': NA,
    });
    expect(page3(model(edit, L2017))['A19:D19']).toBe(NA);
  });

  it('fills the three Section VIII lists (rows 42–48, 43–49 in 2017) and N/A for empty ones', () => {
    for (const layout of LAYOUTS) {
      const r = layout === L2017 ? 43 : 42;
      const m = model((p) => {
        p.other.skills = Array.from({ length: 9 }, (_, i) => `Skill ${i + 1}`);
        p.other.distinctions = ['', ' '];
        p.other.memberships = ['Philippine Association of Social Workers'];
      }, layout);
      const v = page3(m);
      expect(v).toEqual({
        ...Object.fromEntries(
          Array.from({ length: 7 }, (_, i) => [`A${r + i}:B${r + i}`, `Skill ${i + 1}`]),
        ),
        [`C${r}:H${r}`]: NA,
        [`I${r}:K${r}`]: 'Philippine Association of Social Workers',
      });
      expect(m.notes).toEqual([
        {
          code: 'otherOverflow',
          params: { count: 9, rows: 7 },
          labels: { list: 'other.skills' },
          sheet: 'C3',
        },
      ]);
    }
  });

  it('leaves Section VIII blank until a list has an entry', () => {
    expect(page3(model((p) => void (p.other.skills = [''])))).toEqual({});
    const marked = page3(
      model((p) => {
        p.other.memberships = ['Chess Club'];
        p.other.na.memberships = true;
      }),
    );
    expect(marked['I42:K42']).toBe('N/A');
  });

  it('writes N/A across an empty Section VIII once the applicant has gone past it', () => {
    const v = page3(
      model((p) => void (p.questions.q34a = { ...p.questions.q34a!, answer: false })),
    );
    expect(v).toEqual({ 'A42:B42': NA, 'C42:H42': NA, 'I42:K42': NA });
  });

  it('prints the permanent city and province like the residential ones', () => {
    for (const layout of LAYOUTS) {
      const m = model((p) => {
        p.personal.residentialAddress.cityMunicipality = 'Quezon City';
        p.personal.residentialAddress.province = 'Metro Manila';
        p.personal.permanentSameAsResidential = true;
      }, layout);
      const at = (ref: string) => m.pages[0]!.values.find((v) => v.ref === ref)!;
      expect(at('I29:K29')).toMatchObject({ font: at('I22:K22').font, h_align: 'left' });
      expect(at('L29:N29')).toMatchObject({ font: at('L22:N22').font, h_align: 'left' });
    }
  });

  it('prints a mark for characters the font lacks, and says so', () => {
    const m = model((p) => {
      p.personal.name.surname = 'Cruz 😀';
    });
    expect(valuesOf(m)['D10:N10']).toBe('Cruz ?');
    expect(m.notes).toContainEqual({
      code: 'unprintable',
      params: { characters: '😀' },
      sheet: 'C1',
    });
  });

  it('can write everything in capital letters', () => {
    const v = valuesOf(model((p) => void (p.personal.name.surname = 'Dela Cruz'), L2026, true));
    expect(v['D10:N10']).toBe('DELA CRUZ');
  });
});

describe('toRenderModel, page 2 (C2)', () => {
  const LAYOUTS = { 'pds-2026': L2026, 'pds-2025': layout2025 as Layout, 'pds-2017': L2017 };
  function page2(edit: (p: Profile) => void, version: PdsVersionId = 'pds-2026') {
    const p = createEmptyProfile();
    edit(p);
    p.meta.pdsVersion = version;
    const m = toRenderModel(p, LAYOUTS[version]);
    return { v: Object.fromEntries(m.pages[1]!.values.map((x) => [x.ref, x.text])), m };
  }
  const eligibility = (id: string, name: string) => ({
    id,
    name,
    rating: '',
    examDate: '',
    examPlace: '',
    licenseNumber: '',
    validUntil: '',
  });

  it('places an eligibility per version, with N/A for blank optional cells', () => {
    const edit = (p: Profile) => {
      p.eligibility.items = [
        {
          ...eligibility('a', 'RA 1080 (Board/Bar)'),
          rating: '85.50',
          examDate: '2015-08-15',
          examPlace: 'Manila',
          licenseNumber: '0123456',
          validUntil: '2027-08-01',
        },
        eligibility('b', 'Career Service Professional'),
        eligibility('blank', ''),
      ];
    };
    const v26 = page2(edit).v;
    expect(v26).toMatchObject({
      'A5:E5': 'RA 1080 (Board/Bar)',
      F5: '85.50',
      'G5:H5': '15/08/2015',
      'I5:K5': 'Manila',
      L5: '0123456',
      M5: '01/08/2027',
      'A6:E6': 'Career Service Professional',
      F6: NA,
      L6: NA,
      M6: NA,
    });
    expect(v26['G6:H6']).toBeUndefined();
    expect(v26['A7:E7']).toBeUndefined();

    const v25 = page2(edit, 'pds-2025').v;
    expect(v25).toMatchObject({ I5: 'Manila', J5: '0123456', K5: '01/08/2027', J6: NA, K6: NA });
    expect(v25['I5:K5']).toBeUndefined();

    const v17 = page2(edit, 'pds-2017').v;
    expect(v17).toMatchObject({ 'G5:H5': '08/15/2015', 'I5:K5': 'Manila', L5: '0123456' });
    expect(v17.M5).toBe('08/01/2027');
  });

  it('writes N/A across the first row when eligibility is not applicable', () => {
    const edit = (p: Profile) => {
      p.eligibility = { na: true, items: [eligibility('a', 'Kept but hidden')] };
    };
    expect(page2(edit).v).toEqual({
      'A5:E5': NA,
      F5: NA,
      'G5:H5': NA,
      'I5:K5': NA,
      L5: NA,
      M5: NA,
    });
    expect(Object.keys(page2(edit, 'pds-2025').v).sort()).toEqual(
      ['A5:E5', 'F5', 'G5:H5', 'I5', 'J5', 'K5'].sort(),
    );
  });

  it('fills eligibility rows 5–11 and notes the overflow on page 2', () => {
    const { v, m } = page2((p) => {
      p.eligibility.items = Array.from({ length: 9 }, (_, i) => eligibility(`e${i}`, `E${i + 1}`));
    });
    expect(v['A11:E11']).toBe('E7');
    expect(Object.values(v)).not.toContain('E8');
    expect(m.notes).toEqual([
      { code: 'eligibilityOverflow', params: { count: 9, rows: 7 }, sheet: 'C2' },
    ]);
  });

  const job = (id: string, fields: Partial<WorkEntry> = {}): WorkEntry => ({
    id,
    from: '',
    to: '',
    present: false,
    positionTitle: '',
    agency: '',
    monthlySalary: null,
    salaryGradeStep: '',
    appointmentStatus: '',
    governmentService: null,
    ...fields,
  });
  const twoJobs = (p: Profile) => {
    p.work.items = [
      job('now', {
        from: '2023-02-01',
        to: '2024-01-01', // ignored while currently working here
        present: true,
        positionTitle: 'Administrative Officer II',
        agency: 'Department of Education',
        monthlySalary: 21877,
        salaryGradeStep: '11-1',
        appointmentStatus: 'Permanent',
        governmentService: true,
      }),
      job('before', {
        from: '2019-06-03',
        to: '2023-01-31',
        positionTitle: 'Sales Associate',
        agency: 'SM Supermalls',
        monthlySalary: 15000.5,
        appointmentStatus: 'Contractual',
        governmentService: false,
      }),
      job('blank'),
    ];
  };

  it('places work experience in rows 18–45 for 2026 and 2017', () => {
    const v26 = page2(twoJobs).v;
    expect(v26).toMatchObject({
      'A18:B18': '01/02/2023',
      C18: 'PRESENT',
      'D18:F18': 'Administrative Officer II',
      'G18:I18': 'Department of Education',
      J18: '21,877.00',
      K18: '11-1',
      L18: 'Permanent',
      M18: 'Y',
      'A19:B19': '03/06/2019',
      C19: '31/01/2023',
      J19: '15,000.50',
      K19: NA,
      L19: 'Contractual',
      M19: 'N',
    });
    expect(v26['A20:B20']).toBeUndefined();

    const v17 = page2(twoJobs, 'pds-2017').v;
    expect(v17).toMatchObject({
      'A18:B18': '02/01/2023',
      C18: 'PRESENT',
      J18: '21,877.00',
      K18: '11-1',
      L18: 'Permanent',
      M18: 'Y',
      C19: '01/31/2023',
    });
  });

  it('leaves out salary and grade on the 2025 form, with status in J and service in K', () => {
    const v25 = page2(twoJobs, 'pds-2025').v;
    expect(v25).toMatchObject({
      'A18:B18': '01/02/2023',
      C18: 'PRESENT',
      'D18:F18': 'Administrative Officer II',
      'G18:I18': 'Department of Education',
      J18: 'Permanent',
      K18: 'Y',
      J19: 'Contractual',
      K19: 'N',
    });
    expect(Object.values(v25)).not.toContain('21,877.00');
    expect(Object.values(v25)).not.toContain('11-1');
    expect(v25.L18).toBeUndefined();
  });

  it('writes N/A across the first work row when not applicable', () => {
    const na = (p: Profile) => {
      twoJobs(p);
      p.work.na = true;
    };
    expect(page2(na).v).toEqual({
      'A18:B18': NA,
      C18: NA,
      'D18:F18': NA,
      'G18:I18': NA,
      J18: NA,
      K18: NA,
      L18: NA,
      M18: NA,
    });
    expect(Object.keys(page2(na, 'pds-2025').v)).toHaveLength(6);
  });

  it('fills 28 work rows and notes the overflow on page 2', () => {
    const { v, m } = page2((p) => {
      p.work.items = Array.from({ length: 30 }, (_, i) =>
        job(`w${i}`, { positionTitle: `Job ${i + 1}` }),
      );
    });
    expect(v['D45:F45']).toBe('Job 28');
    expect(Object.values(v)).not.toContain('Job 29');
    expect(m.notes).toEqual([
      { code: 'workOverflow', params: { count: 30, rows: 28 }, sheet: 'C2' },
    ]);
  });
});

describe('items 34–40 (page 4)', () => {
  /** YES/NO box ids per question, checked by hand against each workbook (the same in all three). */
  const BOXES = {
    q34a: ['s4097', 's4098'],
    q34b: ['s4099', 's4100'],
    q35a: ['s4101', 's4102'],
    q35b: ['s4103', 's4104'],
    q36: ['s4105', 's4106'],
    q37: ['s4107', 's4108'],
    q38a: ['s4122', 's4123'],
    q38b: ['s4124', 's4125'],
    q39: ['s4109', 's4110'],
    q40a: ['s4111', 's4114'],
    q40b: ['s4112', 's4115'],
    q40c: ['s4113', 's4116'],
  };

  it.each(VERSIONED_LAYOUTS)('finds each question’s YES and NO boxes (%s)', (_, layout) => {
    const map = questionBoxes(layout.pages[3]!);
    expect(map).not.toBeNull();
    for (const q of QUESTION_IDS) expect([map![q].yes, map![q].no]).toEqual(BOXES[q]);
  });

  it.each(VERSIONED_LAYOUTS)(
    'ticks YES or NO and leaves unanswered questions blank (%s)',
    (_, layout) => {
      const m = model((p) => {
        p.questions.q34a.answer = false;
        p.questions.q35b.answer = true;
        p.questions.q40c.answer = false;
      }, layout);
      expect(m.pages[3]!.checked.sort()).toEqual(
        [BOXES.q34a[1], BOXES.q35b[0], BOXES.q40c[1]].sort(),
      );
    },
  );

  it.each(VERSIONED_LAYOUTS)('prints the follow-up of Yes answers only (%s)', (version, layout) => {
    const m = model((p) => {
      const q = p.questions;
      q.q34a = { answer: false, details: 'Uncle, Mayor' };
      q.q34b = { answer: true, details: 'Uncle, Mayor' };
      q.q35a = { answer: true, details: 'Simple neglect of duty, 2015' };
      q.q35b = {
        answer: true,
        details: 'Crim. Case No. 123',
        dateFiled: '2020-01-15',
        caseStatus: 'Dismissed',
      };
      q.q36 = { answer: false, details: 'not printed' };
      q.q37 = { answer: true, details: 'Resigned, ABC Corp., 2019' };
      q.q38a = { answer: true, details: 'Councilor, 2025' };
      q.q38b = { answer: true, details: 'March 2025' };
      q.q39 = { answer: true, details: '', country: 'Canada' };
      q.q40a = { answer: true, details: 'Ifugao' };
      q.q40b = { answer: true, details: '', idNumber: 'PWD-123' };
      q.q40c = { answer: true, details: '', idNumber: 'SP-456' };
    }, layout);
    expect(valuesOf(m, 3)).toEqual({
      'I11:L11': 'Uncle, Mayor',
      'I15:L15': 'Simple neglect of duty, 2015',
      'K19:L19': 'Crim. Case No. 123',
      'J20:L20': version === 'pds-2017' ? '01/15/2020' : '15/01/2020',
      'J21:L21': 'Dismissed',
      'I29:L29': 'Resigned, ABC Corp., 2019',
      'K32:L32': 'Councilor, 2025',
      'K35:L35': 'March 2025',
      'I39:L39': 'Canada',
      L44: 'Ifugao',
      L46: 'PWD-123',
      L48: 'SP-456',
    });
  });

  it('prints both item 34 details when a and b differ', () => {
    const m = model((p) => {
      p.questions.q34a = { answer: true, details: 'Father, Director' };
      p.questions.q34b = { answer: true, details: 'Cousin, Mayor' };
    });
    expect(valuesOf(m, 3)['I11:L11']).toBe('Father, Director; Cousin, Mayor');
  });
});

describe('items 41–42 and the date accomplished', () => {
  const DATE_CELLS = {
    'pds-2026': ['L60:N60', 'J47:M47', 'I50:K50', 'F64:I64'],
    'pds-2025': ['L60:N60', 'J47:K47', 'I50:K50', 'F64:I64'],
    'pds-2017': ['L60:N60', 'J47:M47', 'I51:K51', 'F64:I64'],
  };

  it.each(VERSIONED_LAYOUTS)(
    'fills references, the ID and the date on every page (%s)',
    (version, layout) => {
      const m = model((p) => {
        p.references[0] = {
          name: 'Maria L. Santos',
          address: 'Quezon City',
          contact: '0917 123 4567',
        };
        p.references[2] = {
          name: 'Jose Rizal',
          address: 'Calamba, Laguna',
          contact: 'jose@example.com',
        };
        p.declaration.governmentId = {
          type: 'Passport',
          number: 'P1234567A',
          issuedDate: '2020-01-15',
          issuedPlace: 'DFA Manila',
        };
        p.declaration.dateAccomplished = '2026-12-01';
      }, layout);
      const us = version === 'pds-2017';
      expect(valuesOf(m, 3)).toMatchObject({
        'A52:E52': 'Maria L. Santos',
        F52: 'Quezon City',
        'G52:I52': '0917 123 4567',
        'A54:E54': 'Jose Rizal',
        F54: 'Calamba, Laguna',
        'G54:I54': 'jose@example.com',
        D61: 'Passport',
        'D62:D63': 'P1234567A',
        'D64:D65': us ? '01/15/2020, DFA Manila' : '15/01/2020, DFA Manila',
      });
      expect(valuesOf(m, 3)['A53:E53']).toBeUndefined();
      const date = us ? '12/01/2026' : '01/12/2026';
      DATE_CELLS[version].forEach((ref, page) => {
        expect(valuesOf(m, page)[ref], `page ${page + 1} ${ref}`).toBe(date);
        // The cell exists on that page of this version's workbook.
        expect(layout.pages[page]!.cells.some((c) => c.ref === ref.split(':')[0])).toBe(true);
      });
    },
  );

  it('prints only the part of the issuance that is given', () => {
    const v = valuesOf(
      model((p) => void (p.declaration.governmentId.issuedPlace = 'LTO Quezon City')),
      3,
    );
    expect(v['D64:D65']).toBe('LTO Quezon City');
  });
});
