import personal from './personal';
import family from './family';
import education from './education';
import eligibility from './eligibility';
import work from './work';
import voluntary from './voluntary';
import learning from './learning';
import other from './other';
import questions from './questions';
import references from './references';
import signature from './signature';
import wes from './wes';
import review from './review';
import compare from './compare';

/** The text of the form's sections and of the problems found in the answers. */
const form = {
  personal: personal.personal,
  family: family.family,
  education: education.education,
  eligibility: eligibility.eligibility,
  work: work.work,
  voluntary: voluntary.voluntary,
  learning: learning.learning,
  other: other.other,
  questions: questions.questions,
  references: references.references,
  signature: signature.signature,
  wes: wes.wes,
  review: review.review,
  compare: compare.compare,
  issues: {
    dateInvalid: 'This is not a valid date. Use {{format}}.',
    dateFuture: 'This date is in the future.',
    dateOrder: 'This date is before the start date.',
    dateTooOld: 'Check the year: this date is before 1900.',
    hoursPositive: 'Enter a number of hours greater than 0.',
    numberInvalid: 'Enter a number, e.g. {{example}}.',
    telephoneFormat:
      'Use numbers with the area code, e.g. (02) 8123 4567 or (02) 8123 4567 loc. 123.',
    yearInvalid: 'Use a 4-digit year, e.g. 2010.',
    yearFuture: 'This year is in the future.',
    yearOrder: 'This year is before the year you started.',
    abbreviation: 'Do not abbreviate. Write in full: {{list}}.',
    ...personal.issues,
    ...family.issues,
    ...education.issues,
    ...eligibility.issues,
    ...work.issues,
    ...voluntary.issues,
    ...learning.issues,
    ...other.issues,
    ...questions.issues,
    ...references.issues,
    ...signature.issues,
    ...wes.issues,
  },
};

export default form;
