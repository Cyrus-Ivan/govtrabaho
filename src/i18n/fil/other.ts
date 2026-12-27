import type { DeepStrings } from '../types';
import type en from '../en/other';

const other: DeepStrings<typeof en> = {
  other: {
    intro:
      'Isang item bawat linya. Iwanang blangko ang listahan kung wala kang maidadagdag: N/A ang ipi-print dito.',
    skills: 'Mga natatanging kasanayan at libangan',
    skillsHint: 'hal. Computer programming, Pagsasalita sa publiko, Pagtugtog ng gitara.',
    skillsItem: 'Kasanayan o libangan {{n}}',
    skillsAdd: 'Magdagdag ng kasanayan o libangan',
    skillsEmpty: 'Walang naidagdag na kasanayan o libangan.',
    distinctions: 'Mga di-akademikong parangal / pagkilala',
    distinctionsHint:
      'Mga parangal at pagkilala sa labas ng paaralan. Isulat nang buo, hal. Outstanding Barangay Health Worker, Department of Health, 2022.',
    distinctionsItem: 'Pagkilala {{n}}',
    distinctionsAdd: 'Magdagdag ng pagkilala',
    distinctionsEmpty: 'Walang naidagdag na pagkilala.',
    memberships: 'Pagiging kasapi sa samahan / organisasyon',
    membershipsHint: 'Isulat nang buo, hal. Philippine Association of Social Workers, hindi PASWI.',
    membershipsItem: 'Pagkakasapi {{n}}',
    membershipsAdd: 'Magdagdag ng pagkakasapi',
    membershipsEmpty: 'Walang naidagdag na pagkakasapi.',
    overflow:
      'May puwang para sa {{rows}} ang listahang ito sa pahina 3 ng form. Ang iba ay ipi-print sa karagdagang sheet (C11).',
  },
  issues: {
    otherDuplicate: 'Nailista mo na ito.',
  },
};

export default other;
