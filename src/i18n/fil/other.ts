import type { DeepStrings } from '../types';
import type en from '../en/other';

const other: DeepStrings<typeof en> = {
  other: {
    intro:
      'Isang item bawat linya. Kung wala kang maidadagdag sa isang listahan, i-tsek ang “Hindi angkop”: N/A ang ipi-print dito.',
    skills: 'Mga natatanging kasanayan at libangan',
    skillsNa: 'Hindi angkop: wala akong kasanayan o libangan na ililista',
    skillsHint: 'hal. Computer programming, Pagsasalita sa publiko, Pagtugtog ng gitara.',
    skillsItem: 'Kasanayan o libangan {{n}}',
    skillsAdd: 'Magdagdag ng kasanayan o libangan',
    skillsEmpty: 'Walang naidagdag na kasanayan o libangan.',
    distinctions: 'Mga di-akademikong parangal / pagkilala',
    distinctionsNa: 'Hindi angkop: wala akong pagkilala na ililista',
    distinctionsHint:
      'Mga parangal at pagkilala sa labas ng paaralan. Isulat nang buo, hal. Outstanding Barangay Health Worker, Department of Health, 2022.',
    distinctionsItem: 'Pagkilala {{n}}',
    distinctionsAdd: 'Magdagdag ng pagkilala',
    distinctionsEmpty: 'Walang naidagdag na pagkilala.',
    memberships: 'Pagiging kasapi sa samahan / organisasyon',
    membershipsNa: 'Hindi angkop: wala akong pagkakasapi na ililista',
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
