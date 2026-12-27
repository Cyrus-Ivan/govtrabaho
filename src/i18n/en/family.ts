/** Family section: field copy, plus its messages under `issues`. */
const family = {
  family: {
    nameOrderHint:
      'Write names in full: surname, first name, name extension (if any), middle name.',
    spouseTitle: 'Spouse',
    spouseNa: 'Not applicable: I do not have a spouse',
    singleTip:
      'You chose Single in Personal information. If you have no spouse, tick “Not applicable”.',
    marriedNaWarning:
      'You chose Married in Personal information, but marked spouse as not applicable. Please check.',
    occupation: 'Occupation',
    employer: 'Employer/Business name',
    businessAddress: 'Business address',
    telephone: 'Telephone no.',
    childrenTitle: 'Children',
    childrenHint: 'List all your children with their full names (first name and surname).',
    childrenNa: 'Not applicable: I have no children',
    child: 'Child {{n}}',
    childName: 'Full name',
    addChild: 'Add a child',
    noChildrenYet: 'No children added yet.',
    sortChildren: 'Sort by date of birth',
    childrenOverflow:
      'Page 1 of the form has room for {{rows}} children. The rest are printed on a continuation sheet (C5).',
    fatherTitle: 'Father',
    motherTitle: 'Mother’s maiden name',
    motherHint: 'Her name before marriage, when she was single.',
  },
  issues: {
    childOlder: 'Check the year: this child is not younger than you.',
    childName: 'Write the child’s full name (first name and surname).',
  },
};

export default family;
