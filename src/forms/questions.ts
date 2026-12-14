import { QUESTION_IDS, type QuestionId } from '@/model/constants';
import type { Profile } from '@/model/profile';
import { filled } from '@/forms/validate/rules';

export { QUESTION_IDS, type QuestionId };

/**
 * What a Yes answer asks for on the form:
 * - `details`: "If YES, give details" (34 shares one line for a and b)
 * - `case`: details plus "Date Filed" and "Status of Case/s" (35b)
 * - `country`: "give details (country)" (39)
 * - `specify`: the indigenous group (40a, stored in `details`)
 * - `idNumber`: the PWD or Solo Parent ID number (40b, 40c)
 */
export type FollowUp = 'details' | 'case' | 'country' | 'specify' | 'idNumber';

export const FOLLOW_UP: Record<QuestionId, FollowUp> = {
  q34a: 'details',
  q34b: 'details',
  q35a: 'details',
  q35b: 'case',
  q36: 'details',
  q37: 'details',
  q38a: 'details',
  q38b: 'details',
  q39: 'country',
  q40a: 'specify',
  q40b: 'idNumber',
  q40c: 'idNumber',
};

/** The form's items 34–40 and their lettered parts, as the wizard groups them. */
export const QUESTION_ITEMS = [
  { item: '34', parts: ['q34a', 'q34b'] },
  { item: '35', parts: ['q35a', 'q35b'] },
  { item: '36', parts: ['q36'] },
  { item: '37', parts: ['q37'] },
  { item: '38', parts: ['q38a', 'q38b'] },
  { item: '39', parts: ['q39'] },
  { item: '40', parts: ['q40a', 'q40b', 'q40c'] },
] as const satisfies ReadonlyArray<{ item: string; parts: readonly QuestionId[] }>;

/** The letter printed before a part ("a."), or undefined for single questions. */
export const partLetter = (q: QuestionId) => /[abc]$/.exec(q)?.[0];

type Questions = Profile['questions'];

/**
 * Item 34 has one "If YES, give details" line for both a and b. The wizard shows one field and
 * stores its text in both `q34a.details` and `q34b.details`, so each answer carries its own
 * details (progress and saved files stay simple). This reads it back: the first filled value.
 */
export const q34Details = (qs: Questions) =>
  filled(qs.q34a?.details) ? qs.q34a.details : (qs.q34b?.details ?? '');

/** Whether item 34's shared details line is needed (a or b answered Yes). */
export const q34NeedsDetails = (qs: Questions) =>
  qs.q34a?.answer === true || qs.q34b?.answer === true;
