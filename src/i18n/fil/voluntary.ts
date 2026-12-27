import type { DeepStrings } from '../types';
import type en from '../en/voluntary';

const voluntary: DeepStrings<typeof en> = {
  voluntary: {
    title:
      'Boluntaryong gawain o pakikilahok sa civic, non-government, people’s o voluntary organization',
    intro:
      'Ilista ang walang bayad na gawain para sa civic group, NGO, people’s organization, grupo ng simbahan at iba pa. Isulat nang buo ang pangalan at address ng organisasyon. Huwag paikliin.',
    na: 'Hindi angkop: wala akong boluntaryong gawain na ililista',
    entry: 'Organisasyon {{n}}',
    add: 'Magdagdag ng organisasyon',
    addAnother: 'Magdagdag ng isa pang organisasyon',
    empty: 'Wala pang naidagdag na boluntaryong gawain.',
    overflow:
      'May puwang para sa {{rows}} entry ang pahina 3 ng form. Ang iba ay ipi-print sa karagdagang sheet (C9).',
    organization: 'Pangalan at address ng organisasyon',
    organizationHint:
      'Buong pangalan at address, hal. Philippine Red Cross, Bonifacio Drive, Manila.',
    from: 'Mula',
    to: 'Hanggang',
    dateHint: 'Mga petsa, {{format}}.',
    hours: 'Bilang ng oras',
    hoursHint: 'Kabuuang oras, hal. 40 o 12.5.',
    position: 'Posisyon / uri ng gawain',
    positionHint: 'hal. Boluntaryong tutor, Relief operations.',
  },
  issues: {
    voluntaryOrganization: 'Isulat ang pangalan at address ng organisasyon.',
  },
};

export default voluntary;
