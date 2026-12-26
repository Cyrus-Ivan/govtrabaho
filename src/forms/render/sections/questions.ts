import type { LayoutPage } from '@/forms/layouts/types';
import { QUESTION_IDS, type QuestionId } from '@/forms/questions';
import { filled } from '@/forms/validate/rules';
import type { RenderContext } from '../context';
import { on } from '../target';

/**
 * Items 34–40 on page 4 (C4), checked against the official workbooks; the same cells in all three
 * versions. Each value goes in the blank cells beside or under its "If YES" label.
 */
export const QUESTIONS = {
  /** One line under "If YES, give details" shared by 34 a and b. */
  q34Details: on.C4('I11:L11', { item: 'Question 34' }),
  q35aDetails: on.C4('I15:L15', { item: 'Question 35 a' }),
  /** 35b has no blank row for details: they go on the label's underline, right of the label. */
  q35bDetails: on.C4('K19:L19', { v: 'bottom', maxLines: 1, item: 'Question 35 b' }),
  q35bDateFiled: on.C4('J20:L20', { item: 'Question 35 b, date filed' }),
  q35bCaseStatus: on.C4('J21:L21', { item: 'Question 35 b, status of case' }),
  q36Details: on.C4('I25:L25', { item: 'Question 36' }),
  q37Details: on.C4('I29:L29', { item: 'Question 37' }),
  q38aDetails: on.C4('K32:L32', { item: 'Question 38 a' }),
  q38bDetails: on.C4('K35:L35', { item: 'Question 38 b' }),
  q39Country: on.C4('I39:L39', { item: 'Question 39' }),
  /** Right of "If YES, please specify:" / "please specify ID No:". */
  q40aSpecify: on.C4('L44', { v: 'top', item: 'Question 40 a' }),
  q40bIdNumber: on.C4('L46', { v: 'top', item: 'Question 40 b' }),
  q40cIdNumber: on.C4('L48', { v: 'top', item: 'Question 40 c' }),
} as const;

export interface YesNoBoxes {
  yes: string;
  no: string;
}

/**
 * The YES/NO tick boxes of each question, read from the page: sorted top to bottom they pair up
 * per question in form order (34a, 34b, 35a, … 40c), YES on the left. `null` if the page does not
 * have the expected 24 boxes.
 */
export function questionBoxes(page: LayoutPage): Record<QuestionId, YesNoBoxes> | null {
  const boxes = page.checkboxes
    .filter((b) => b.label === 'YES' || b.label === 'NO')
    .sort((a, b) => a.y - b.y || a.x - b.x);
  if (boxes.length !== QUESTION_IDS.length * 2) return null;
  const map: Partial<Record<QuestionId, YesNoBoxes>> = {};
  for (const [i, q] of QUESTION_IDS.entries()) {
    const pair = [boxes[2 * i]!, boxes[2 * i + 1]!].sort((a, b) => a.x - b.x);
    if (pair[0]!.label !== 'YES' || pair[1]!.label !== 'NO') return null;
    map[q] = { yes: pair[0]!.id, no: pair[1]!.id };
  }
  return map as Record<QuestionId, YesNoBoxes>;
}

export function renderQuestions(ctx: RenderContext) {
  const { put } = ctx;
  const qs = ctx.profile.questions;
  const page = ctx.page('C4');
  const boxes = page ? questionBoxes(page) : null;

  for (const q of QUESTION_IDS) {
    const answer = qs[q]?.answer;
    if (boxes && answer !== null && answer !== undefined)
      ctx.tick('C4', answer ? boxes[q].yes : boxes[q].no);
  }

  const yes = (q: QuestionId) => qs[q]?.answer === true;
  const a = (q: QuestionId) => qs[q]!;

  if (yes('q34a') || yes('q34b')) {
    // The wizard keeps 34a and 34b details equal; different values (e.g. from an edited file)
    // are both printed.
    const details = (['q34a', 'q34b'] as const).filter(yes).map((q) => a(q).details.trim());
    put(QUESTIONS.q34Details, [...new Set(details.filter(filled))].join('; '));
  }
  if (yes('q35a')) put(QUESTIONS.q35aDetails, a('q35a').details);
  if (yes('q35b')) {
    put(QUESTIONS.q35bDetails, a('q35b').details);
    put(QUESTIONS.q35bDateFiled, ctx.date(a('q35b').dateFiled ?? ''));
    put(QUESTIONS.q35bCaseStatus, a('q35b').caseStatus);
  }
  if (yes('q36')) put(QUESTIONS.q36Details, a('q36').details);
  if (yes('q37')) put(QUESTIONS.q37Details, a('q37').details);
  if (yes('q38a')) put(QUESTIONS.q38aDetails, a('q38a').details);
  if (yes('q38b')) put(QUESTIONS.q38bDetails, a('q38b').details);
  if (yes('q39')) put(QUESTIONS.q39Country, a('q39').country);
  if (yes('q40a')) put(QUESTIONS.q40aSpecify, a('q40a').details);
  if (yes('q40b')) put(QUESTIONS.q40bIdNumber, a('q40b').idNumber);
  if (yes('q40c')) put(QUESTIONS.q40cIdNumber, a('q40c').idNumber);
}
