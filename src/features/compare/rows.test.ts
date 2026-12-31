import i18n from '@/i18n';
import '@/i18n/form';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { sampleProfile } from '@/test/sampleProfile';
import { compareSections, fullName, type Cell } from './rows';

const sections = compareSections(i18n.t);
const cell = (p: Profile, id: string): Cell =>
  sections
    .flatMap((s) => s.rows)
    .find((r) => r.id === id)!
    .cell(p);
/** Everything a cell says, one string per entry. */
const said = (c: Cell) =>
  c.kind === 'entries'
    ? c.entries.map((e) =>
        [e.title, ...e.lines, ...(e.lists ?? []).flatMap((l) => l.items)]
          .filter(Boolean)
          .join(' | '),
      )
    : c.kind;

describe('compareSections', () => {
  it('has every section of the form, in its order', () => {
    expect(sections.map((s) => s.id)).toEqual([
      'personal',
      'family',
      'education',
      'eligibility',
      'work',
      'voluntary',
      'learning',
      'other',
      'questions',
      'references',
      'signature',
      'wes',
    ]);
    const ids = sections.flatMap((s) => s.rows.map((r) => r.id));
    expect(new Set(ids).size).toBe(ids.length);
    // No label is left as a translation key.
    for (const r of sections.flatMap((s) => s.rows)) expect(r.label).not.toMatch(/^\w+\.\w+$/);
  });

  it('shows a blank form as blank in every row', () => {
    const p = createEmptyProfile();
    for (const r of sections.flatMap((s) => s.rows))
      expect([r.id, said(r.cell(p))]).toEqual([r.id, []]);
  });

  it('lists work, newest first, with everything typed about each job', () => {
    const p = sampleProfile();
    p.work.items.reverse();
    expect(said(cell(p, 'work'))).toEqual([
      'Administrative Officer V | Department of Education | 01/03/2021 – Present | Permanent | Government service | Monthly salary: ₱43,030.00 | Salary grade and step: 18-2',
      'Human Resource Assistant | Maligaya Trading Corporation | 11/02/2016 – 28/02/2021 | Regular | Not government service',
    ]);
  });

  it('shows personal details, eligibility, training, voluntary work and the WES', () => {
    const p = sampleProfile();
    expect(fullName(p.personal.name)).toBe('DELA CRUZ, Juana Santos Jr.');
    expect(said(cell(p, 'birth'))).toEqual(['07/03/1990']);
    expect(said(cell(p, 'citizenship'))).toEqual(['Dual citizenship · By birth · Canada']);
    expect(said(cell(p, 'permanent'))).toEqual(said(cell(p, 'residential')));
    expect(said(cell(p, 'children'))).toEqual(['Ana Dela Cruz · 01/06/2015']);
    expect(said(cell(p, 'eligibility'))).toEqual([
      'Career Service Professional | Rating: 85.5 | 05/08/2012 · Manila',
    ]);
    expect(said(cell(p, 'learning'))).toEqual([
      'Records Management Training | 02/05/2022 – 04/05/2022 | Hours: 24 · Technical | Civil Service Commission',
    ]);
    expect(said(cell(p, 'voluntary'))).toEqual([
      'Volunteer | Philippine Red Cross, Manila | 07/03/2020 – 08/03/2020 | Hours: 16',
    ]);
    expect(said(cell(p, 'wes'))).toEqual([expect.stringContaining('Cleared a backlog')]);
    expect(said(cell(p, 'target'))).toEqual(['Supervising Administrative Officer']);
  });

  it('tells "not applicable" from blank', () => {
    const p = sampleProfile();
    p.work.na = p.eligibility.na = p.voluntary.na = p.learning.na = true;
    p.family.spouse.na = p.family.children.na = p.other.na.skills = true;
    for (const id of [
      'work',
      'wes',
      'eligibility',
      'voluntary',
      'learning',
      'spouse',
      'children',
      'skills',
    ])
      expect([id, cell(p, id).kind]).toEqual([id, 'na']);
  });

  it('gives the details that go with a Yes, and none with a No', () => {
    const p = sampleProfile();
    p.questions.q34b = { answer: true, details: '' };
    p.questions.q34a = { answer: false, details: 'Cousin of the director' };
    p.questions.q35b = {
      answer: true,
      details: 'Civil complaint',
      dateFiled: '2019-04-15',
      caseStatus: 'Dismissed',
    };
    p.questions.q39 = { answer: true, details: '', country: 'Canada' };
    p.questions.q40b = { answer: true, details: '', idNumber: 'PWD-1' };
    p.questions.q36 = { answer: false, details: 'left over' };
    expect(said(cell(p, 'q34a'))).toEqual(['No']);
    expect(said(cell(p, 'q34b'))).toEqual(['Yes | Cousin of the director']);
    expect(said(cell(p, 'q35b'))).toEqual([
      'Yes | Civil complaint | Date filed: 15/04/2019 | Status of case/s: Dismissed',
    ]);
    expect(said(cell(p, 'q39'))).toEqual(['Yes | Canada']);
    expect(said(cell(p, 'q40b'))).toEqual(['Yes | ID no.: PWD-1']);
    expect(said(cell(p, 'q36'))).toEqual(['No']);
  });
});
