import {
  Award,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  FileText,
  GraduationCap,
  HandHeart,
  HelpCircle,
  PenLine,
  Sparkles,
  User,
  Users,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';

/** Wizard sections, in order (plan FR-1.1). `item` is the PDS section/item reference. */
export const STEPS = [
  { id: 'personal', icon: User, item: 'I' },
  { id: 'family', icon: Users, item: 'II' },
  { id: 'education', icon: GraduationCap, item: 'III' },
  { id: 'eligibility', icon: Award, item: 'IV' },
  { id: 'work', icon: Briefcase, item: 'V' },
  { id: 'voluntary', icon: HandHeart, item: 'VI' },
  { id: 'learning', icon: BookOpen, item: 'VII' },
  { id: 'other', icon: Sparkles, item: 'VIII' },
  { id: 'questions', icon: HelpCircle, item: '34–40' },
  { id: 'references', icon: UserCheck, item: '41–42' },
  { id: 'signature', icon: PenLine, item: '42' },
  { id: 'wes', icon: FileText, item: 'WES' },
  { id: 'review', icon: ClipboardCheck, item: '' },
] as const satisfies ReadonlyArray<{ id: string; icon: LucideIcon; item: string }>;

export type StepId = (typeof STEPS)[number]['id'];

export const STEP_IDS = STEPS.map((s) => s.id) as StepId[];

export function isStepId(value: string): value is StepId {
  return (STEP_IDS as string[]).includes(value);
}

export function stepIndex(id: StepId): number {
  return STEP_IDS.indexOf(id);
}

/** Sections grouped into a few parts so the navigation is not overwhelming. */
export const GROUPS = [
  { id: 'about', steps: ['personal', 'family'] },
  { id: 'education', steps: ['education', 'eligibility'] },
  { id: 'experience', steps: ['work', 'voluntary', 'learning', 'other'] },
  { id: 'declarations', steps: ['questions', 'references', 'signature'] },
  { id: 'finish', steps: ['wes', 'review'] },
] as const satisfies ReadonlyArray<{ id: string; steps: readonly StepId[] }>;

export type GroupId = (typeof GROUPS)[number]['id'];

export function groupOf(step: StepId): (typeof GROUPS)[number] {
  return GROUPS.find((g) => (g.steps as readonly StepId[]).includes(step))!;
}
