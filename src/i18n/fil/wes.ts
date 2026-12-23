import type { DeepStrings } from '../types';
import type en from '../en/wes';

const wes: DeepStrings<typeof en> = {
  wes: {
    targetTitle: 'Posisyong ina-applyan mo',
    targetHint:
      'Hinihingi ng mga tagubilin ng sheet ang karanasan sa trabahong may kaugnayan sa posisyong ito. Isulat nang buo ang posisyon.',
    target: 'Posisyong ina-applyan',
    jobsTitle: 'Iyong mga trabaho',
    jobsHint:
      'Galing ang mga ito sa Karanasan sa trabaho, simula sa pinakabago. Isama lang ang mga may kaugnayan sa posisyon. Doon din kinukuha ang mga petsa, posisyon at ahensya.',
    noJobs:
      'Idagdag muna ang iyong mga trabaho sa Karanasan sa trabaho. Lalabas ang mga ito rito, kaya hindi mo na kailangang i-type ulit.',
    noWork:
      'Minarkahan mong hindi angkop ang Karanasan sa trabaho, kaya walang ilalagay sa sheet na ito.',
    goToWork: 'Pumunta sa Karanasan sa trabaho',
    untitledJob: 'Trabahong wala pang posisyon',
    include: 'Isama ang trabahong ito sa sheet',
    officeUnit: 'Pangalan ng opisina o unit',
    officeUnitHint: 'Buong pangalan, hal. Human Resource Management Division.',
    supervisor: 'Agarang superbisor',
    supervisorHint: 'Buong pangalan, hal. Maria Santos.',
    agencyLocation: 'Lokasyon ng ahensya o organisasyon',
    agencyLocationHint: 'Lungsod o munisipalidad at probinsya, hal. Quezon City, Metro Manila.',
    accomplishments: 'Mga nagawa at ambag (kung mayroon)',
    accomplishmentsHint:
      'Isa sa bawat bullet. Magsimula sa salitang nagsasaad ng kilos, at lagyan ng bilang kung kaya.',
    accomplishment: 'Nagawa {{n}}',
    addAccomplishment: 'Magdagdag ng nagawa',
    noAccomplishments: 'Walang naidagdag. Ipi-print ng sheet ang N/A.',
    duties: 'Buod ng aktuwal na tungkulin',
    dutiesHint: 'Ang ginawa mo sa trabahong ito, isang tungkulin sa bawat bullet.',
    duty: 'Tungkulin {{n}}',
    addDuty: 'Magdagdag ng tungkulin',
    noDuties: 'Wala pang naidagdag na tungkulin.',
    preview: 'Tingnan ang Work Experience Sheet',
  },
  issues: {
    wesTarget: 'Isulat ang posisyong ina-applyan mo.',
    wesOffice: 'Idagdag ang opisina o unit, kung hindi ay N/A ang ipi-print ng sheet.',
    wesSupervisor: 'Idagdag ang agarang superbisor, kung hindi ay N/A ang ipi-print ng sheet.',
    wesLocation: 'Idagdag kung saan matatagpuan ang ahensya o organisasyon.',
    wesDuties: 'Magdagdag ng kahit isang tungkulin para sa trabahong ito.',
  },
};

export default wes;
