import type { DeepStrings } from '../types';
import type en from '../en/eligibility';

const eligibility: DeepStrings<typeof en> = {
  eligibility: {
    title: 'Civil service eligibility',
    hint: 'Career service, RA 1080 (board/bar), mga eligibility sa ilalim ng special laws, CES/CSEE, at Barangay eligibility. Isulat nang buo.',
    na: 'Hindi angkop: wala akong civil service eligibility',
    entry: 'Eligibility {{n}}',
    add: 'Magdagdag ng eligibility',
    empty: 'Wala pang naidagdag na eligibility.',
    overflow:
      'May puwang ang pahina 2 ng form para sa {{rows}} eligibility. Ang iba ay ipi-print sa karagdagang sheet (C7).',
    name: 'Eligibility',
    nameHint: 'Pumili sa listahan o i-type ito, hal. Career Service Professional.',
    rating: 'Rating',
    ratingHint: 'Kung mayroon, hal. 85.50.',
    examDate: 'Petsa ng eksaminasyon o pagkakaloob',
    examPlace: 'Lugar ng eksaminasyon o pagkakaloob',
    examPlaceHint: 'Lungsod o munisipyo, hal. Quezon City.',
    licenseNumber: 'Numero ng lisensya',
    licenseHint: 'Kung mayroon, hal. para sa RA 1080 (board/bar).',
    validUntil: 'Valid ang lisensya hanggang',
    validUntil_2017: 'Petsa ng bisa ng lisensya',
    dateHint: 'Gamitin ang {{format}}.',
  },
  issues: {
    eligibilityName: 'Isulat ang pangalan ng eligibility.',
    validUntilOrder: 'Mas maaga ang petsang ito kaysa sa petsa ng eksaminasyon o pagkakaloob.',
    licenseValidity:
      'Naglagay ka ng numero ng lisensya. Idagdag ang petsa kung hanggang kailan ito valid.',
    validityLicense: 'Naglagay ka ng petsa ng bisa. Idagdag ang numero ng lisensya.',
  },
};

export default eligibility;
