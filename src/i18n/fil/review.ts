import type { DeepStrings } from '../types';
import type en from '../en/review';

const review: DeepStrings<typeof en> = {
  review: {
    readyTitle: 'Mukhang kumpleto na ang iyong PDS',
    readyBody: 'Walang nakitang problema. Suriin muli ang form, saka i-print o i-export.',
    errorsTitle: 'Ayusin ang mga ito bago magsumite',
    warningsTitle: 'Mainam na suriin',
    summary_one: '{{count}} dapat ayusin',
    summary_other: '{{count}} dapat ayusin',
    warningsSummary_one: '{{count}} dapat suriin',
    warningsSummary_other: '{{count}} dapat suriin',
    incompleteTitle: 'Mga bahaging hindi pa napupunan',
    incompleteHint: 'Mananatiling blangko ang mga ito sa form hangga’t hindi mo nakukumpleto.',
    fix: 'Pumunta sa {{section}}',
    versionTitle: 'Bersyon ng form',
    versionChange:
      'Gamitin ang bersyong hinihingi ng iyong ahensya. Mananatili ang mga sagot mo kapag nagpalit.',
    rule_pds2026:
      'Ayon sa CSC MC No. 05, s. 2026, dapat sagutan ang bersyong ito sa MS Excel format, gamit ang computer, may e-signature o digital certificate at petsa sa ibaba ng bawat pahina. I-export ito bilang Excel para maisumite.',
    rule_pds2025:
      'Maaaring sagutan ang bersyong ito sa Word o Excel, o sulat-kamay sa malalaking titik. Maaari itong lagyan ng wet signature, e-signature o digital certificate. Tinatanggap lang ito habang nasa transisyon sa Revised 2026.',
    rule_pds2017:
      'Napalitan na ang bersyong ito, pero may mga ahensyang humihingi pa rin nito. Magtanong muna sa iyong ahensya bago ito isumite.',
    exportTitle: 'I-print at i-export',
    exportLead:
      'Magbukas ng form para masuri ito bawat pahina. Doon ito i-print, o i-export bilang PDF, Excel o Word.',
    letterCaseHint:
      'Itsura ng mga sagot mo sa na-print at na-export na PDS. Hindi nagbabago ang na-type mo, at laging ayon sa na-type ang mga email address at ang Work Experience Sheet.',
    openPds: 'Buksan ang PDS',
    openWes: 'Buksan ang Work Experience Sheet',
    saveFile: 'I-backup',
    eraseTitle: 'Hindi sa iyo ang computer na ito?',
    eraseBody:
      'I-save muna ang iyong mga file, saka burahin ang dokumentong ito para hindi makita ng susunod na gagamit.',
    saveHint: 'Ang .govtrabaho file ang iyong backup, at paraan para maituloy sa ibang device.',
  },
};

export default review;
