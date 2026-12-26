import type { DeepStrings } from '../types';
import type en from '../en/learning';

const learning: DeepStrings<typeof en> = {
  learning: {
    title: 'Mga learning and development (L&D) intervention / training program na dinaluhan',
    intro:
      'Ilista ang mga training, seminar at programang dinaluhan mo habang nagtatrabaho, simula sa pinakahuli. Isulat nang buo ang pamagat at ang institusyong nagsagawa o nag-sponsor. Huwag paikliin (hal. Civil Service Commission, hindi CSC).',
    na: 'Hindi angkop: wala akong training na ililista',
    entry: 'Training {{n}}',
    add: 'Magdagdag ng training',
    addAnother: 'Magdagdag ng isa pang training',
    empty: 'Wala pang naidagdag na training.',
    sort: 'Ayusin ayon sa petsa, pinakahuli muna',
    overflow:
      'May puwang para sa {{rows}} training ang pahina 3 ng form. Ang iba ay ipi-print sa karagdagang sheet (C10).',
    titleField: 'Pamagat ng L&D intervention / training program',
    titleHint: 'Buong pamagat, hal. Basic Course on Records Management.',
    from: 'Mula',
    to: 'Hanggang',
    dateHint: 'Mga petsa ng pagdalo, {{format}}.',
    hours: 'Bilang ng oras',
    hoursHint: 'Kabuuang oras, hal. 24 o 7.5.',
    type: 'Uri ng L&D',
    typeHint: 'hal. Managerial, Supervisory, Technical o Foundation.',
    sponsor: 'Isinagawa / in-sponsor ng',
    sponsorHint: 'Buong pangalan ng institusyon, hal. Civil Service Commission, hindi CSC.',
  },
  issues: {
    learningOrder: 'Hinihingi ng form na mauna ang pinakabago mong training.',
    learningTitle: 'Isulat ang pamagat ng training.',
  },
};

export default learning;
