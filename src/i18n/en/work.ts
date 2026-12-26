/** Work experience section: field copy, plus its messages under `issues`. */
const work = {
  work: {
    title: 'Work experience',
    hint: 'Include private employment. Start with your current or most recent job. Write position titles and agency or company names in full. Do not abbreviate.',
    na: 'Not applicable: I have no work experience',
    entry: 'Job {{n}}',
    add: 'Add a job',
    empty: 'No jobs added yet.',
    sort: 'Sort by date (newest first)',
    overflow:
      'Page 2 of the form has room for {{rows}} jobs. The rest are printed on a continuation sheet (C8).',
    noSalaryColumns:
      'The 2025 form has no monthly salary and salary grade columns, so those fields are hidden. What you typed is kept for the 2026 and 2017 forms.',
    from: 'From',
    to: 'To',
    dateHint: 'Use {{format}}.',
    present: 'Currently working here (prints PRESENT)',
    positionTitle: 'Position title',
    positionTitleHint: 'Full title, e.g. Administrative Officer II, not AO II.',
    agency: 'Department, agency, office or company',
    agencyHint: 'Complete name, e.g. Department of Education, not DepEd.',
    monthlySalary: 'Monthly salary',
    monthlySalaryHint: 'In figures, e.g. 21,877.00.',
    salaryGradeStep: 'Salary/job/pay grade and step',
    salaryGradeStepHint: 'Format 00-0, e.g. 24-2. Leave empty if not applicable.',
    appointmentStatus: 'Status of appointment',
    appointmentStatusHint: 'e.g. Permanent, Temporary, Casual, Contractual, Job Order.',
    governmentService: 'Government service?',
    yes: 'Yes',
    no: 'No',
  },
  issues: {
    workBeforeBirth: 'Check the year: this is before you were born.',
    workOrder: 'The form asks for your most recent job first.',
    workFrom: 'Add the date you started.',
    workTo: 'Add the date you left, or tick “Currently working here”.',
    workDateOrder: 'This date is before the start date.',
    positionTitle: 'Write the position title in full.',
    workAgency: 'Write the complete name of the agency or company.',
    salaryPositive: 'Enter the monthly salary, e.g. 21,877.00.',
    salaryGradeFormat: 'Use the format 00-0: grade, a dash, then step, e.g. 24-2 or 01-1.',
    amountInvalid: 'Enter an amount in figures, e.g. 21,877.00.',
  },
};

export default work;
