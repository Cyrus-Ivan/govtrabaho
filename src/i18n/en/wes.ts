/** Work Experience Sheet section: field copy, plus its messages under `issues`. */
const wes = {
  wes: {
    targetTitle: 'Position you are applying for',
    targetHint:
      'The sheet’s instructions ask for work experience relevant to this position. Spell the position out in full.',
    target: 'Position applied for',
    jobsTitle: 'Your jobs',
    jobsHint:
      'These come from Work experience, most recent first. Include only the ones relevant to the position. Dates, position and agency are taken from there.',
    noJobs:
      'Add your jobs in Work experience first. They will appear here, so you do not type them twice.',
    noWork:
      'You marked Work experience as not applicable, so there is nothing to put on this sheet.',
    goToWork: 'Go to Work experience',
    untitledJob: 'Job with no position yet',
    include: 'Include this job on the sheet',
    officeUnit: 'Name of office or unit',
    officeUnitHint: 'In full, e.g. Human Resource Management Division.',
    supervisor: 'Immediate supervisor',
    supervisorHint: 'Full name, e.g. Maria Santos.',
    agencyLocation: 'Location of the agency or organization',
    agencyLocationHint: 'City or municipality and province, e.g. Quezon City, Metro Manila.',
    accomplishments: 'Accomplishments and contributions (if any)',
    accomplishmentsHint: 'One per bullet. Start with an action word, and add numbers if you can.',
    accomplishment: 'Accomplishment {{n}}',
    addAccomplishment: 'Add an accomplishment',
    noAccomplishments: 'None added. The sheet will print N/A.',
    duties: 'Summary of actual duties',
    dutiesHint: 'What you did in this job, one duty per bullet.',
    duty: 'Duty {{n}}',
    addDuty: 'Add a duty',
    noDuties: 'No duties added yet.',
    preview: 'See the Work Experience Sheet',
  },
  issues: {
    wesTarget: 'Write the position you are applying for.',
    wesOffice: 'Add the office or unit, or the sheet will print N/A.',
    wesSupervisor: 'Add your immediate supervisor, or the sheet will print N/A.',
    wesLocation: 'Add where the agency or organization is located.',
    wesDuties: 'Add at least one duty for this job.',
  },
};

export default wes;
