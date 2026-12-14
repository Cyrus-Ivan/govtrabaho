import type { DeepStrings } from '../types';
import type en from '../en/references';

const references: DeepStrings<typeof en> = {
  references: {
    title: 'Mga reference',
    hint: 'Tatlong tao na hindi mo kamag-anak sa dugo o sa kasal (person not related by consanguinity or affinity to applicant/appointee).',
    reference: 'Reference {{n}}',
    name: 'Pangalan',
    nameHint: 'Buong pangalan, hal. Maria L. Santos.',
    address_2026: 'Address ng opisina / tirahan',
    address_2017: 'Address',
    contact_2026: 'Contact no. at/o e-mail',
    contact_2017: 'Numero ng telepono',
    contactHint: 'Numero ng telepono, e-mail address, o pareho (paghiwalayin ng “/”).',
    idTitle: 'Government-issued ID',
    idHint:
      'Isang ID na maipapakita mo kapag pinirmahan mo ang PDS, hal. Passport, GSIS, SSS, PRC, Driver’s License, UMID o PhilSys ID.',
    idType: 'Government-issued ID',
    idTypeHint: 'I-type o piliin ang uri ng ID.',
    idNumber: 'Numero ng ID/Lisensya/Pasaporte',
    issuedDate: 'Petsa ng pag-isyu',
    issuedPlace: 'Lugar ng pag-isyu',
    issuedPlaceHint: 'Kung saan inisyu ang ID, hal. Manila o DFA NCR East.',
    dateTitle: 'Petsa ng pagsagot',
    dateHint:
      'Ang petsa ng pagpirma mo sa form. Ipi-print ito sa bawat pahina, ayon sa gabay ng 2025 at 2026.',
    dateAccomplished: 'Petsa ng pagsagot',
  },
  issues: {
    referenceName: 'Isulat ang pangalan ng reference na ito.',
    referenceContact: 'Gumamit ng numero ng telepono o e-mail address, hal. 0917 123 4567.',
  },
};

export default references;
