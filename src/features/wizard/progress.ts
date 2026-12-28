import type { Profile } from '@/model/profile';
import { QUESTION_IDS } from '@/model/constants';
import { filled } from '@/forms/validate/rules';
import { wesRows } from '@/forms/wes';
import { GROUPS, type GroupId, type StepId } from './steps';

/**
 * How much of each section is filled in, from 0 to 1. It counts the items the form needs (or that
 * were marked "N/A"). Optional fields such as middle name, e-mail, and ID numbers are not counted.
 * `null` means the section has nothing to fill in (Review), so it is left out of group progress.
 */
const ratio = (checks: boolean[]) =>
  checks.length === 0 ? 1 : checks.filter(Boolean).length / checks.length;
/** A list counts once an entry says what it is: a card that was only added is still blank. */
const listOrNa = <T>(section: { na: boolean; items: T[] }, name: (item: T) => string) =>
  section.na || section.items.some((item) => filled(name(item)));

export function stepProgress(p: Profile, step: StepId): number | null {
  switch (step) {
    case 'personal': {
      const x = p.personal;
      const addressDone = (a: typeof x.residentialAddress) =>
        filled(a.barangay) && filled(a.cityMunicipality) && filled(a.province);
      return ratio([
        filled(x.name.surname),
        filled(x.name.firstName),
        filled(x.birthDate),
        filled(x.birthPlace),
        x.sexAtBirth !== null,
        x.civilStatus !== null && (x.civilStatus !== 'other' || filled(x.civilStatusOther)),
        x.heightM !== null,
        x.weightKg !== null,
        filled(x.bloodType),
        x.citizenship.type !== null &&
          (x.citizenship.type !== 'dual' ||
            (x.citizenship.dualBy !== null && filled(x.citizenship.country))),
        addressDone(x.residentialAddress),
        x.permanentSameAsResidential || addressDone(x.permanentAddress),
        filled(x.mobile) || filled(x.telephone),
      ]);
    }
    case 'family': {
      const f = p.family;
      return ratio([
        f.spouse.na || (filled(f.spouse.name.surname) && filled(f.spouse.name.firstName)),
        filled(f.father.surname) && filled(f.father.firstName),
        filled(f.mother.surname) && filled(f.mother.firstName),
        listOrNa(f.children, (c) => c.fullName),
      ]);
    }
    case 'education': {
      const has = (level: string) => p.education.some((e) => e.level === level && filled(e.school));
      return ratio([has('elementary'), has('secondary')]);
    }
    case 'eligibility':
      return ratio([listOrNa(p.eligibility, (e) => e.name)]);
    case 'work':
      return ratio([listOrNa(p.work, (e) => e.positionTitle)]);
    case 'voluntary':
      return ratio([listOrNa(p.voluntary, (e) => e.organization)]);
    case 'learning':
      return ratio([listOrNa(p.learning, (e) => e.title)]);
    case 'other':
      return ratio([
        p.other.skills.some(filled),
        p.other.distinctions.some(filled),
        p.other.memberships.some(filled),
      ]);
    case 'questions':
      return ratio(
        QUESTION_IDS.map((q) => {
          const a = p.questions[q];
          return (
            !!a &&
            a.answer !== null &&
            (a.answer === false || filled(a.details) || filled(a.idNumber) || filled(a.country))
          );
        }),
      );
    case 'references': {
      const id = p.declaration.governmentId;
      return ratio([
        ...p.references.map((r) => filled(r.name) && filled(r.address) && filled(r.contact)),
        filled(id.type) && filled(id.number),
      ]);
    }
    case 'signature':
      return ratio([p.declaration.photoAssetId !== null, p.declaration.signatureAssetId !== null]);
    case 'wes': {
      if (p.work.na) return 1;
      const included = wesRows(p);
      if (included.length === 0) return 0;
      return ratio(included.map(({ entry }) => entry.duties.some((d) => filled(d))));
    }
    case 'review':
      return null;
  }
}

/** Average progress of a group's sections (sections with nothing to fill are skipped). */
export function groupProgress(p: Profile, group: GroupId): number {
  const g = GROUPS.find((x) => x.id === group)!;
  const values = g.steps.map((s) => stepProgress(p, s)).filter((v): v is number => v !== null);
  return values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
}

/** Whole-form progress, used on small screens. */
export function overallProgress(p: Profile): number {
  const values = GROUPS.flatMap((g) => g.steps.map((s) => stepProgress(p, s))).filter(
    (v): v is number => v !== null,
  );
  return values.reduce((a, b) => a + b, 0) / values.length;
}
