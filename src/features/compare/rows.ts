import type { TFunction } from 'i18next';
import { entriesOf } from '@/forms/education';
import { eligibilityStarted } from '@/forms/eligibility';
import { learningStarted, sortNewestFirst } from '@/forms/learning';
import { OTHER_LISTS, otherItems } from '@/forms/other';
import { FOLLOW_UP, QUESTION_ITEMS, partLetter, q34Details } from '@/forms/questions';
import { filled } from '@/forms/validate/rules';
import { wesRows } from '@/forms/wes';
import { sortWorkByDate, workStarted } from '@/forms/work';
import type { StepId } from '@/features/wizard/steps';
import { formatDate } from '@/lib/dates';
import { formatAmount } from '@/lib/numbers';
import { EDUCATION_LEVELS, type QuestionId } from '@/model/constants';
import type { Address, PersonName, Profile } from '@/model/profile';

/** One item of an answer: a job, a school, a child… */
export interface Entry {
  title?: string;
  lines: string[];
  lists?: Array<{ label: string; items: string[] }>;
}

/** What one file answers to one item of the form. No entries means it was left blank. */
export type Cell = { kind: 'na' } | { kind: 'entries'; entries: Entry[] } | SignatureCell;
type SignatureCell = { kind: 'image'; assetId: string };

export interface CompareRow {
  id: string;
  label: string;
  cell: (p: Profile) => Cell;
}

export interface CompareSection {
  id: StepId;
  title: string;
  rows: CompareRow[];
}

/** One date format for all: the files may use different versions of the form. */
const date = (iso: string) => formatDate(iso, 'dd/mm/yyyy');
const join = (parts: Array<string | null | undefined>, separator = ' · ') =>
  parts
    .filter(filled)
    .map((s) => s.trim())
    .join(separator);

const NA: Cell = { kind: 'na' };
const entries = (list: Entry[]): Cell => ({ kind: 'entries', entries: list });
/** Plain lines of text, without the empty ones. */
const text = (...lines: string[]): Cell => {
  const kept = lines.filter(filled);
  return entries(kept.length ? [{ lines: kept }] : []);
};
/** Short items, one below the other. */
const items = (list: string[]): Cell => entries(list.map((line) => ({ lines: [line] })));

/** "DELA CRUZ, Juana Santos Jr." */
export function fullName(n: PersonName): string {
  const given = join([n.firstName, n.middleName, n.nameExtension], ' ');
  return join([n.surname.toUpperCase(), given], ', ');
}

const address = (a: Address) =>
  join(
    [
      a.houseBlockLot,
      a.street,
      a.subdivision,
      a.barangay,
      a.cityMunicipality,
      a.province,
      a.zipCode,
    ],
    ', ',
  );

/** Every item of the PDS and the Work Experience Sheet, in the form's order. */
export function compareSections(t: TFunction): CompareSection[] {
  const labelled = (label: string, value: string) =>
    filled(value) ? `${label}: ${value.trim()}` : '';
  const hours = (n: number | null) => (n === null ? '' : t('compare.hours', { n }));
  const period = (e: { from: string; to: string; present?: boolean }) =>
    join([date(e.from), e.present ? t('compare.present') : date(e.to)], ' – ');
  const entry = (title: string, lines: string[], lists?: Entry['lists']): Entry => ({
    ...(filled(title) ? { title: title.trim() } : {}),
    lines: lines.filter(filled),
    ...(lists?.some((l) => l.items.length) ? { lists: lists.filter((l) => l.items.length) } : {}),
  });

  const personal: CompareRow[] = [
    { id: 'name', label: t('personal.nameTitle'), cell: (p) => text(fullName(p.personal.name)) },
    {
      id: 'birth',
      label: t('personal.birthDate'),
      cell: (p) => text(date(p.personal.birthDate)),
    },
    { id: 'birthPlace', label: t('personal.birthPlace'), cell: (p) => text(p.personal.birthPlace) },
    {
      id: 'sex',
      label: t('personal.sexAtBirth'),
      cell: ({ personal: x }) => text(x.sexAtBirth ? t(`personal.${x.sexAtBirth}`) : ''),
    },
    {
      id: 'civilStatus',
      label: t('personal.civilStatus'),
      cell: ({ personal: x }) => {
        if (!x.civilStatus) return text();
        if (x.civilStatus === 'other')
          return text(join([t('personal.otherStatus'), x.civilStatusOther], ': '));
        return text(t(`personal.${x.civilStatus}`));
      },
    },
    {
      id: 'body',
      label: t('personal.physicalTitle'),
      cell: ({ personal: x }) =>
        text(
          join([
            x.heightM === null ? '' : `${x.heightM} m`,
            x.weightKg === null ? '' : `${x.weightKg} kg`,
            x.bloodType,
          ]),
        ),
    },
    {
      id: 'citizenship',
      label: t('personal.citizenship'),
      cell: ({ personal: { citizenship: c } }) => {
        if (c.type !== 'dual') return text(c.type ? t('personal.filipino') : '');
        const by =
          c.dualBy && t(c.dualBy === 'birth' ? 'personal.byBirth' : 'personal.byNaturalization');
        return text(join([t('personal.dual'), by, c.country]));
      },
    },
    {
      id: 'residential',
      label: t('personal.residentialTitle'),
      cell: (p) => text(address(p.personal.residentialAddress)),
    },
    {
      id: 'permanent',
      label: t('personal.permanentTitle'),
      cell: ({ personal: x }) =>
        text(address(x.permanentSameAsResidential ? x.residentialAddress : x.permanentAddress)),
    },
    {
      id: 'contact',
      label: t('personal.contactTitle'),
      cell: ({ personal: x }) => text(x.mobile, x.telephone, x.email),
    },
    {
      id: 'ids',
      label: t('personal.idsTitle'),
      cell: ({ personal: { ids } }) =>
        text(
          ...(
            [
              'umid',
              'gsis',
              'pagibig',
              'philhealth',
              'sss',
              'philsys',
              'tin',
              'agencyEmployeeNo',
            ] as const
          ).map((id) => labelled(t(`personal.id_${id}`), ids[id])),
        ),
    },
  ];

  const family: CompareRow[] = [
    {
      id: 'spouse',
      label: t('family.spouseTitle'),
      cell: ({ family: { spouse: s } }) => {
        if (s.na) return NA;
        const e = entry(fullName(s.name), [
          labelled(t('family.occupation'), s.occupation),
          labelled(t('family.employer'), s.employer),
          labelled(t('family.businessAddress'), s.businessAddress),
          labelled(t('family.telephone'), s.telephone),
        ]);
        return entries(e.title || e.lines.length ? [e] : []);
      },
    },
    { id: 'father', label: t('family.fatherTitle'), cell: (p) => text(fullName(p.family.father)) },
    { id: 'mother', label: t('family.motherTitle'), cell: (p) => text(fullName(p.family.mother)) },
    {
      id: 'children',
      label: t('family.childrenTitle'),
      cell: ({ family: { children: c } }) =>
        c.na ? NA : items(c.items.map((x) => join([x.fullName, date(x.birthDate)])).filter(filled)),
    },
  ];

  const education: CompareRow[] = EDUCATION_LEVELS.map((level) => ({
    id: level,
    label: t(`education.level_${level}`),
    cell: (p) =>
      entries(
        entriesOf(p.education, level)
          .map((e) =>
            entry(e.degree, [
              e.school,
              join([e.fromYear, e.toYear], ' – '),
              labelled(t('education.yearGraduated'), e.yearGraduated),
              labelled(t('education.highestLevelUnits'), e.highestLevelUnits),
              labelled(t('compare.honors'), e.honors),
            ]),
          )
          .filter((e) => e.title || e.lines.length),
      ),
  }));

  const eligibility: CompareRow = {
    id: 'eligibility',
    label: t('eligibility.name'),
    cell: ({ eligibility: s }) =>
      s.na
        ? NA
        : entries(
            s.items
              .filter(eligibilityStarted)
              .map((e) =>
                entry(e.name, [
                  labelled(t('eligibility.rating'), e.rating),
                  join([date(e.examDate), e.examPlace]),
                  labelled(t('eligibility.licenseNumber'), e.licenseNumber),
                  labelled(t('eligibility.validUntil'), date(e.validUntil)),
                ]),
              ),
          ),
  };

  const work: CompareRow = {
    id: 'work',
    label: t('compare.jobs'),
    cell: ({ work: s }) =>
      s.na
        ? NA
        : entries(
            sortWorkByDate(s.items.filter(workStarted)).map((w) =>
              entry(w.positionTitle, [
                w.agency,
                period(w),
                w.appointmentStatus,
                w.governmentService === null
                  ? ''
                  : t(w.governmentService ? 'compare.government' : 'compare.private_sector'),
                w.monthlySalary === null
                  ? ''
                  : labelled(t('work.monthlySalary'), `₱${formatAmount(w.monthlySalary)}`),
                labelled(t('compare.grade'), w.salaryGradeStep),
              ]),
            ),
          ),
  };

  const voluntary: CompareRow = {
    id: 'voluntary',
    label: t('compare.organizations'),
    cell: ({ voluntary: s }) =>
      s.na
        ? NA
        : entries(
            sortNewestFirst(s.items)
              .map((v) => entry(v.position, [v.organization, period(v), hours(v.hours)]))
              .filter((e) => e.title || e.lines.length),
          ),
  };

  const learning: CompareRow = {
    id: 'learning',
    label: t('compare.trainings'),
    cell: ({ learning: s }) =>
      s.na
        ? NA
        : entries(
            sortNewestFirst(s.items.filter(learningStarted)).map((l) =>
              entry(l.title, [period(l), join([hours(l.hours), l.type]), l.sponsor]),
            ),
          ),
  };

  const other: CompareRow[] = OTHER_LISTS.map((list) => ({
    id: list,
    label: t(`other.${list}`),
    cell: (p) => (p.other.na[list] ? NA : items(otherItems(p, list))),
  }));

  const answer = (p: Profile, q: QuestionId): Cell => {
    const a = p.questions[q];
    if (!a || a.answer === null) return text();
    if (!a.answer) return text(t('work.no'));
    const follow = FOLLOW_UP[q];
    return entries([
      entry(t('work.yes'), [
        // Item 34 has one line of details for both of its parts.
        q === 'q34a' || q === 'q34b' ? q34Details(p.questions) : a.details,
        follow === 'case' ? labelled(t('questions.dateFiled'), date(a.dateFiled ?? '')) : '',
        follow === 'case' ? labelled(t('questions.caseStatus'), a.caseStatus ?? '') : '',
        follow === 'country' ? (a.country ?? '') : '',
        follow === 'idNumber' ? labelled(t('compare.idNumber'), a.idNumber ?? '') : '',
      ]),
    ]);
  };
  const questions: CompareRow[] = QUESTION_ITEMS.flatMap(({ item, parts }) =>
    parts.map((q) => ({
      id: q,
      // 34's parts only make sense after the question they share.
      label: `${item}${partLetter(q) ?? ''}. ${item === '34' ? `${t('questions.title_34')}, ` : ''}${t(`questions.${q}`)}`,
      cell: (p: Profile) => answer(p, q),
    })),
  );

  const references: CompareRow[] = [
    {
      id: 'references',
      label: t('references.title'),
      cell: (p) =>
        entries(
          p.references
            .map((r) => entry(r.name, [r.address, r.contact]))
            .filter((e) => e.title || e.lines.length),
        ),
    },
    {
      id: 'governmentId',
      label: t('references.idTitle'),
      cell: ({ declaration: { governmentId: g } }) =>
        text(g.type, g.number, join([date(g.issuedDate), g.issuedPlace])),
    },
    {
      id: 'dateAccomplished',
      label: t('references.dateAccomplished'),
      cell: (p) => text(date(p.declaration.dateAccomplished)),
    },
  ];

  const signature: CompareRow = {
    id: 'signature',
    label: t('signature.signatureTitle'),
    cell: ({ declaration: { signatureAssetId: id } }) =>
      id ? { kind: 'image', assetId: id } : text(),
  };

  const wes: CompareRow[] = [
    { id: 'target', label: t('wes.target'), cell: (p) => text(p.wes.targetPosition) },
    {
      id: 'wes',
      label: t('compare.wesJobs'),
      cell: (p) =>
        p.work.na
          ? NA
          : entries(
              wesRows(p).map(({ work: w, entry: e }) =>
                entry(
                  w.positionTitle,
                  [
                    join([w.agency, e.agencyLocation], ', '),
                    period(w),
                    labelled(t('wes.officeUnit'), e.officeUnit),
                    labelled(t('wes.supervisor'), e.supervisor),
                  ],
                  [
                    {
                      label: t('compare.accomplishments'),
                      items: e.accomplishments.filter(filled),
                    },
                    { label: t('wes.duties'), items: e.duties.filter(filled) },
                  ],
                ),
              ),
            ),
    },
  ];

  const rows: Array<[StepId, CompareRow[]]> = [
    ['personal', personal],
    ['family', family],
    ['education', education],
    ['eligibility', [eligibility]],
    ['work', [work]],
    ['voluntary', [voluntary]],
    ['learning', [learning]],
    ['other', other],
    ['questions', questions],
    ['references', references],
    ['signature', [signature]],
    ['wes', wes],
  ];
  return rows.map(([id, list]) => ({ id, title: t(`steps.${id}.title`), rows: list }));
}
