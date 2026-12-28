import { emptyEligibility } from '@/forms/eligibility';
import { emptyLearning } from '@/forms/learning';
import { emptyVoluntary } from '@/forms/voluntary';
import { emptyWork } from '@/forms/work';
import { createEmptyProfile } from '@/model/profile';
import { groupProgress, overallProgress, stepProgress } from './progress';
import { GROUPS, STEP_IDS, groupOf } from './steps';

describe('wizard groups', () => {
  it('cover every section exactly once, in order', () => {
    expect(GROUPS.flatMap((g) => g.steps)).toEqual(STEP_IDS);
    expect(groupOf('work').id).toBe('experience');
    expect(groupOf('review').id).toBe('finish');
  });
});

describe('section progress', () => {
  it('starts at zero (except sections with nothing to fill)', () => {
    const p = createEmptyProfile();
    expect(stepProgress(p, 'personal')).toBe(0);
    expect(stepProgress(p, 'review')).toBeNull();
    expect(groupProgress(p, 'about')).toBe(0);
    expect(overallProgress(p)).toBe(0);
  });

  it('counts filled items, and "N/A" counts as done', () => {
    const p = createEmptyProfile();
    p.family.spouse.na = true;
    p.family.children.na = true;
    p.family.father = { surname: 'Cruz', firstName: 'Pedro', middleName: '', nameExtension: '' };
    expect(stepProgress(p, 'family')).toBe(0.75);
    p.family.mother = { surname: 'Santos', firstName: 'Maria', middleName: '', nameExtension: '' };
    expect(stepProgress(p, 'family')).toBe(1);
    expect(groupProgress(p, 'about')).toBe(0.5);
  });

  it('group progress fills as each section in it is completed', () => {
    const p = createEmptyProfile();
    p.eligibility.na = true;
    expect(groupProgress(p, 'education')).toBe(0.5);
    p.education.push(
      {
        id: 'e1',
        level: 'elementary',
        school: 'Pasig Elementary School',
        degree: 'PRIMARY EDUCATION',
        fromYear: '2000',
        toYear: '2006',
        highestLevelUnits: '',
        yearGraduated: '2006',
        honors: '',
      },
      {
        id: 'e2',
        level: 'secondary',
        school: 'Rizal High School',
        degree: 'HIGH SCHOOL',
        fromYear: '2006',
        toYear: '2010',
        highestLevelUnits: '',
        yearGraduated: '2010',
        honors: '',
      },
    );
    expect(groupProgress(p, 'education')).toBe(1);
  });

  it('does not count an entry that was added but is still blank', () => {
    const p = createEmptyProfile();
    p.family.children.items = [{ id: 'c', fullName: '', birthDate: '' }];
    p.eligibility.items = [emptyEligibility('e')];
    p.work.items = [emptyWork('w')];
    p.voluntary.items = [emptyVoluntary('v')];
    p.learning.items = [emptyLearning('l')];
    p.other.skills = [''];
    p.other.memberships = ['  '];
    for (const step of ['family', 'eligibility', 'work', 'voluntary', 'learning', 'other'] as const)
      expect(stepProgress(p, step), step).toBe(0);

    p.family.children.items[0]!.fullName = 'Ana Cruz';
    p.eligibility.items[0]!.name = 'Career Service Professional';
    p.work.items[0]!.positionTitle = 'Clerk';
    p.voluntary.items[0]!.organization = 'Philippine Red Cross';
    p.learning.items[0]!.title = 'Records Management';
    p.other.skills = ['', 'Chess'];
    expect(stepProgress(p, 'family')).toBe(0.25);
    for (const step of ['eligibility', 'work', 'voluntary', 'learning'] as const)
      expect(stepProgress(p, step), step).toBe(1);
    expect(stepProgress(p, 'other')).toBeCloseTo(1 / 3);
  });

  it('Other Information is complete with lists marked not applicable', () => {
    const p = createEmptyProfile();
    p.other.skills = ['Chess'];
    p.other.na.distinctions = true;
    expect(stepProgress(p, 'other')).toBeCloseTo(2 / 3);
    p.other.na.memberships = true;
    expect(stepProgress(p, 'other')).toBe(1);
  });

  it('questions need an answer, and details for every "Yes"', () => {
    const p = createEmptyProfile();
    for (const q of Object.values(p.questions)) q.answer = false;
    expect(stepProgress(p, 'questions')).toBe(1);
    p.questions.q39!.answer = true;
    expect(stepProgress(p, 'questions')).toBeLessThan(1);
    p.questions.q39!.country = 'Canada';
    expect(stepProgress(p, 'questions')).toBe(1);
  });

  it('the Work Experience Sheet is complete when there is no work experience', () => {
    const p = createEmptyProfile();
    expect(stepProgress(p, 'wes')).toBe(0);
    p.work.na = true;
    expect(stepProgress(p, 'wes')).toBe(1);
    expect(groupProgress(p, 'finish')).toBe(1);
  });
});
