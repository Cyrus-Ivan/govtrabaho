/** Civil service eligibility section: field copy, plus its messages under `issues`. */
const eligibility = {
  eligibility: {
    title: 'Civil service eligibility',
    hint: 'Career service, RA 1080 (board/bar), eligibilities under special laws, CES/CSEE, and Barangay eligibilities. Write them in full.',
    na: 'Not applicable: I have no civil service eligibility',
    entry: 'Eligibility {{n}}',
    add: 'Add an eligibility',
    empty: 'No eligibilities added yet.',
    overflow:
      'Page 2 of the form has room for {{rows}} eligibilities. The rest are printed on a continuation sheet (C7).',
    name: 'Eligibility',
    nameHint: 'Pick from the list or type it, e.g. Career Service Professional.',
    rating: 'Rating',
    ratingHint: 'If applicable, e.g. 85.50.',
    examDate: 'Date of examination or conferment',
    examPlace: 'Place of examination or conferment',
    examPlaceHint: 'City or municipality, e.g. Quezon City.',
    licenseNumber: 'License number',
    licenseHint: 'If applicable, e.g. for RA 1080 (board/bar).',
    validUntil: 'License valid until',
    validUntil_2017: 'License date of validity',
    dateHint: 'Use {{format}}.',
  },
  issues: {
    eligibilityName: 'Write the name of the eligibility.',
    validUntilOrder: 'This date is before the date of examination or conferment.',
    licenseValidity: 'You gave a license number. Add the date the license is valid until.',
    validityLicense: 'You gave a validity date. Add the license number.',
  },
};

export default eligibility;
