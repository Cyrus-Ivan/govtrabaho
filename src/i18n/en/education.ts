/** Education section: field copy, plus its messages under `issues`. */
const education = {
  education: {
    intro:
      'Write school names and courses in full. Do not abbreviate. Elementary and secondary are needed; leave the other levels empty if they do not apply (N/A is printed).',
    level_elementary: 'Elementary',
    level_secondary: 'Secondary',
    level_vocational: 'Vocational / trade course',
    level_college: 'College',
    level_graduate: 'Graduate studies',
    optionalLevelHint: 'Leave empty if this does not apply to you.',
    schoolN: 'School {{n}}',
    add: 'Add {{level}}',
    addAnother: 'Add another {{level}} school',
    emptyRequired: 'Add the school you attended.',
    emptyOptional: 'None added. N/A will be printed.',
    overflow:
      'The form has one row per level. Other schools for this level are printed on a continuation sheet (C6).',
    school: 'Name of school',
    schoolHint: 'Full name, e.g. Rizal Elementary School, not RES.',
    degree: 'Basic education, degree or course',
    degreeHint_elementary: 'If you graduated, write PRIMARY EDUCATION.',
    degreeHint_secondary:
      'HIGH SCHOOL (old curriculum), or JUNIOR HIGH SCHOOL or SENIOR HIGH SCHOOL (K to 12).',
    degreeHint_vocational: 'Full name of the course.',
    degreeHint_college: 'In full, e.g. BACHELOR OF SCIENCE IN PSYCHOLOGY.',
    degreeHint_graduate: 'In full, e.g. MASTER OF ARTS IN HISTORY.',
    fromYear: 'Attended from (year)',
    toYear: 'Attended to (year)',
    yearGraduated: 'Year graduated',
    yearGraduatedHint: 'If you graduated.',
    highestLevelUnits: 'Highest level or units earned',
    highestLevelUnitsHint: 'Only if you did not graduate, e.g. Grade 9, or 72 units.',
    honors: 'Scholarship or academic honors received',
    honorsHint: 'Leave empty if none.',
  },
  issues: {
    schoolName: 'Write the name of the school.',
    educationOutcome: 'Add the year you graduated, or the highest level or units you earned.',
    educationBothOutcomes:
      'Fill in this only if you did not graduate. You also gave a year graduated.',
  },
};

export default education;
