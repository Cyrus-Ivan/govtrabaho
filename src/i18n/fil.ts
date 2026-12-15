import type { Messages } from './en';
import personal from './fil/personal';
import family from './fil/family';
import education from './fil/education';
import eligibility from './fil/eligibility';
import work from './fil/work';
import voluntary from './fil/voluntary';
import learning from './fil/learning';
import other from './fil/other';
import questions from './fil/questions';
import references from './fil/references';
import signature from './fil/signature';

const fil: Messages = {
  app: {
    name: 'GovTrabaho',
    tagline: 'Libreng gawaan ng PDS at WES',
    skipToContent: 'Lumaktaw sa pangunahing nilalaman',
  },
  strip: {
    text: 'Libre at open-source · Nasa browser mo lang ang iyong datos',
    disclaimer: 'Hindi kaugnay ng Civil Service Commission',
  },
  nav: {
    home: 'Home',
    builder: 'Gawaan ng PDS',
    privacy: 'Privacy',
    about: 'Tungkol',
    menu: 'Menu',
    sections: 'Mga bahagi',
    preview: 'Preview',
    form: 'Form',
  },
  file: {
    menu: 'File',
    new: 'Bagong PDS',
    open: 'Buksan ang file…',
    save: 'I-save ang file',
    saveAs: 'I-save bilang…',
    export: 'I-export…',
    comingSoon: 'Malapit na',
    recent: 'Mga kamakailan sa browser na ito',
    untitled: 'PDS na walang pangalan',
    notSaved: 'Hindi pa naka-save sa file',
    unsavedIn: 'May hindi pa naka-save sa {{name}}',
    savedIn: 'Naka-save sa {{name}}',
    busy: 'Pinoproseso…',
    drop: 'Ihulog dito ang iyong .govtrabaho file para buksan',
    cancel: 'Kanselahin',
    close: 'Isara',
    save_title: 'I-save ang iyong PDS sa file',
    save_lead:
      'Itago ang file na ito para maituloy sa kahit anong device. Buksan ito sa GovTrabaho anumang oras.',
    save_name: 'Pangalan ng file',
    save_protect: 'Protektahan gamit ang passphrase',
    save_passphrase: 'Passphrase',
    save_confirm: 'Ulitin ang passphrase',
    save_passphraseHint:
      'Hindi bababa sa 8 character. Kapag nakalimutan mo ito, hindi na mabubuksan ang file. Walang paraan para i-reset ito.',
    save_tooShort: 'Gumamit ng hindi bababa sa 8 character.',
    save_mismatch: 'Hindi magkapareho ang mga passphrase.',
    save_warning:
      'May personal na impormasyon mo ang file na ito. Ingatan ito at ibahagi lamang sa mga taong pinagkakatiwalaan mo.',
    save_picker: 'Pumili kung saan ise-save',
    save_download: 'I-download ang file',
    save_share: 'Ibahagi / I-save sa…',
    save_failed: 'Hindi ma-save ang file. Subukang muli o pumili ng ibang lugar.',
    save_unsavable:
      'Hindi ma-save ang file dahil masyadong mahaba ang ilan sa iyong mga sagot. Paikliin ang mga ito at subukang muli.',
    pass_title: 'Protektado ang file na ito',
    pass_lead: 'Ilagay ang passphrase para sa {{name}}.',
    pass_wrong: 'Mali ang passphrase. Subukang muli.',
    pass_open: 'Buksan',
    conflict_title: 'May mas bagong pagbabago sa browser na ito',
    conflict_lead:
      'Mas luma ang {{name}} kaysa sa kopya ng PDS na ito sa browser na ito. Ano ang gusto mong gawin?',
    conflict_browser: 'Browser na ito: huling binago {{date}}',
    conflict_file: 'File: huling binago {{date}}',
    conflict_useFile: 'Gamitin ang file',
    conflict_useFileHint: 'Palitan ang kopya sa browser na ito ng laman ng file.',
    conflict_keepBrowser: 'Panatilihin ang bersyon sa browser na ito',
    conflict_keepBrowserHint: 'Huwag pansinin ang lumang file. Mag-save muli para ma-update ito.',
    conflict_copy: 'Buksan bilang hiwalay na kopya',
    conflict_copyHint: 'Panatilihin pareho. Bubukas ang file bilang bagong PDS.',
    error_title: 'Hindi mabuksan ang file na ito',
    'error_too-large':
      'Masyadong malaki ang file (higit 20 MB). Maaaring hindi ito GovTrabaho file.',
    'error_not-govtrabaho':
      'Hindi ito GovTrabaho file. Pumili ng file na nagtatapos sa .govtrabaho.',
    error_corrupt:
      'Sira ang file o binago ito sa labas ng GovTrabaho, kaya hindi ito mapagkakatiwalaan. Subukan ang ibang kopya.',
    'error_newer-version':
      'Ginawa ang file na ito sa mas bagong bersyon ng GovTrabaho. I-refresh ang pahina para mag-update, at subukang muli.',
    'error_wrong-passphrase': 'Mali ang passphrase.',
    error_invalid: 'May datos sa file na hindi mabasa ng GovTrabaho. Maaaring sira ito.',
    error_cancelled: 'Kinansela ang pagbukas.',
    error_unsavable:
      'Masyadong mahaba ang ilan sa iyong mga sagot para ma-save. Paikliin ang mga ito at subukang muli.',
    'error_save-failed': 'Hindi ma-save ang file. Subukang muli o pumili ng ibang lugar.',
    error_refresh: 'I-refresh ang pahina',
    nudge_title: 'Magtabi ng kopya ng iyong PDS',
    nudge_body:
      'Sa browser na ito lang naka-save ang iyong trabaho. Mag-save ng .govtrabaho file para maituloy sa ibang device o magkaroon ng backup.',
    nudge_action: 'I-save ang file',
    nudge_dismiss: 'Isara',
  },
  status: {
    savedBrowser: 'Naka-save sa browser na ito',
    saving: 'Sine-save…',
    error: 'Hindi ma-save sa browser na ito',
    notStarted: 'Hindi pa nagsisimula',
    unsavedFile: 'Hindi pa naka-save sa file',
  },
  settings: {
    language: 'Wika',
    theme: 'Tema',
    themeSystem: 'Sistema',
    themeLight: 'Maliwanag',
    themeDark: 'Madilim',
    formVersion: 'Bersyon ng form',
  },
  version: {
    current: 'Kasalukuyan',
    transition: 'Transisyon',
    superseded: 'Luma',
  },
  landing: {
    title: 'Sagutan ang iyong PDS sa ilang minuto. Libre.',
    lead: 'Sagutan ang Personal Data Sheet (CS Form No. 212) at Work Experience Sheet gamit ang gabay na form, at i-download ito sa opisyal na layout. Walang sign-up. Hindi umaalis sa iyong device ang iyong datos.',
    start: 'Simulan ang aking PDS',
    continue: 'Ituloy kung saan ka huminto',
    continueNamed: 'Ituloy: {{name}}',
    open: 'Magbukas ng naka-save na file',
    valuesTitle: 'Bakit GovTrabaho',
    free: 'Libre, palagi',
    freeBody:
      'Walang bayad, walang sign-up, walang watermark. Open source ang code sa ilalim ng MIT license.',
    private: 'Pribado mula umpisa',
    privateBody:
      'Sa browser mo nangyayari ang lahat. Wala kaming database, kaya hindi namin nakikita ang iyong PDS.',
    versions: 'Anumang bersyon, anumang format',
    versionsBody:
      'Revised 2026, 2025 o 2017, i-export bilang PDF, Excel o Word sa opisyal na layout.',
    mobile: 'Gumagana sa iyong phone',
    mobileBody:
      'Ginawa para sa phone, tablet at computer. Ituloy anumang oras gamit ang sarili mong save file.',
    versionTitle: 'Aling bersyon ang dapat kong gamitin?',
    versionBody:
      'Ang Revised 2026 ang kasalukuyang form (CSC MC No. 05, s. 2026). May ilang ahensya na humihingi pa ng lumang bersyon. Laging sundin ang job posting.',
    savingTitle: 'Paano gumagana ang pag-save',
    savingBody:
      'Awtomatikong naka-save ang iyong trabaho sa browser na ito. Para ituloy sa ibang device o magkaroon ng ligtas na kopya, gamitin ang File → I-save para magtabi ng .govtrabaho file, at buksan ito rito anumang oras, parang dokumento.',
  },
  wizard: {
    stepOf: 'Hakbang {{current}} sa {{total}}',
    partOf: 'Bahagi {{current}} sa {{total}}: {{group}}',
    percentComplete: '{{percent}}% tapos na',
    groupProgress: '{{group}}: {{percent}}% tapos na',
    back: 'Bumalik',
    next: 'I-save at magpatuloy',
    finish: 'Pumunta sa review',
    placeholder: 'Ginagawa pa ang bahaging ito. Malapit nang dumating ang mga field para rito.',
    previewTitle: 'Preview ng form',
    noProfileTitle: 'Magsimula ng bagong PDS',
    noProfileBody: 'Wala pang PDS sa device na ito.',
  },
  groups: {
    about: 'Tungkol sa iyo',
    education: 'Edukasyon at eligibility',
    experience: 'Karanasan',
    declarations: 'Mga deklarasyon at ID',
    finish: 'Pagtatapos',
  },
  steps: {
    personal: {
      title: 'Personal na impormasyon',
      description: 'Pangalan, kapanganakan, mga ID, at contact information.',
    },
    family: { title: 'Pamilya', description: 'Asawa, magulang, at mga anak.' },
    education: {
      title: 'Edukasyon',
      description: 'Mga paaralang pinasukan, mula elementarya hanggang graduate studies.',
    },
    eligibility: {
      title: 'Civil service eligibility',
      description: 'Mga eligibility, board o bar rating, at lisensya.',
    },
    work: {
      title: 'Karanasan sa trabaho',
      description: 'Lahat ng trabaho sa gobyerno at pribado, simula sa pinakabago.',
    },
    voluntary: {
      title: 'Boluntaryong gawain',
      description: 'Mga civic, non-government, at volunteer na organisasyon.',
    },
    learning: {
      title: 'Learning and development',
      description: 'Mga training at programang dinaluhan.',
    },
    other: {
      title: 'Iba pang impormasyon',
      description: 'Mga kasanayan, libangan, parangal, at membership.',
    },
    questions: {
      title: 'Mga tanong 34 hanggang 40',
      description: 'Mga Oo/Hindi na tanong tungkol sa kamag-anak, kaso, at estado.',
    },
    references: {
      title: 'Mga reference at ID',
      description: 'Tatlong reference at isang government-issued ID.',
    },
    signature: {
      title: 'Litrato at pirma',
      description: 'Passport-size na litrato at iyong e-signature.',
    },
    wes: {
      title: 'Work Experience Sheet',
      description: 'Mga tungkulin at nagawa sa mga trabahong may kaugnayan sa posisyon.',
    },
    review: {
      title: 'Review at export',
      description: 'Suriin ang mga isyu, pumili ng bersyon at format, at i-download.',
    },
  },
  list: {
    moveUp: 'Iakyat ang {{title}}',
    moveDown: 'Ibaba ang {{title}}',
    remove: 'Alisin ang {{title}}',
    added: 'Naidagdag ang {{title}}.',
    removed: 'Naalis ang {{title}}.',
    moved: 'Nailipat ang {{title}} sa posisyon {{position}}.',
    sorted: 'Naayos ang listahan.',
  },
  form: {
    yes: 'Oo',
    no: 'Hindi',
    useToday: 'Gamitin ang petsa ngayon',
  },
  preview: {
    page: 'Pahina {{n}} ng {{total}}',
    pageLabel: 'Pahina {{n}} ng {{total}} ng {{title}}, may laman na ng iyong mga sagot',
    previousPage: 'Nakaraang pahina',
    nextPage: 'Susunod na pahina',
    zoomIn: 'Palakihin',
    zoomOut: 'Paliitin',
    fitWidth: 'Ikasya sa lapad',
    loading: 'Nilo-load ang form…',
    failed:
      'Hindi ma-load ang preview ng form. Tingnan ang iyong koneksyon at i-refresh ang pahina.',
    clipped:
      'Sa aktuwal na laki, hindi kasya ang pahinang ito sa napiling papel. Piliin ang “fit to page” para buo itong mai-print.',
    childrenOverflow:
      'Naglista ka ng {{count}} anak. {{rows}} lang ang kasya sa pahina 1; ang iba ay ipi-print sa karagdagang sheet.',
    educationOverflow:
      '{{level}}: {{count}} paaralan. Isa lang ang kasya sa pahina 1; ang iba ay ipi-print sa karagdagang sheet.',
    eligibilityOverflow:
      'Naglista ka ng {{count}} eligibility. {{rows}} lang ang kasya sa pahina 2; ang iba ay ipi-print sa karagdagang sheet (C7).',
    workOverflow:
      'Naglista ka ng {{count}} trabaho. {{rows}} lang ang kasya sa pahina 2; ang iba ay ipi-print sa karagdagang sheet (C8).',
    voluntaryOverflow:
      'Naglista ka ng {{count}} boluntaryong gawain. {{rows}} lang ang kasya sa pahina 3; ang iba ay ipi-print sa karagdagang sheet (C9).',
    learningOverflow:
      'Naglista ka ng {{count}} training. {{rows}} lang ang kasya sa pahina 3; ang iba ay ipi-print sa karagdagang sheet (C10).',
    otherOverflow:
      '{{list}}: {{count}} item. {{rows}} lang ang kasya sa pahina 3; ang iba ay ipi-print sa karagdagang sheet (C11).',
  },
  footer: {
    disclaimer:
      'Ang GovTrabaho ay libre, independyente, at open-source na proyekto. Hindi ito kaugnay o inendorso ng Civil Service Commission o anumang ahensya ng gobyerno. Laging alamin kung anong bersyon ng form ang hinihingi ng ahensya.',
    official: 'Opisyal na CSC forms',
    source: 'Source code',
    license: 'MIT License',
    design: 'Disenyo batay sa BetterGov.ph Kapwa design system',
  },
  privacy: {
    title: 'Privacy',
    lead: 'Ginawa ang GovTrabaho para hindi namin makita kailanman ang iyong personal na datos.',
    dataTitle: 'Ang datos ng iyong PDS',
    dataBody:
      'Lahat ng tina-type mo, kasama ang litrato at pirma, ay nakaimbak lamang sa browser na ito (IndexedDB) at sa mga file na pinili mong i-save. Walang account at walang database. Walang ipinapadala sa anumang server.',
    prefsTitle: 'Mga kagustuhan',
    prefsBody:
      'Tinatandaan ang iyong wika, tema at laki ng papel sa local storage ng browser na ito. Hindi kami gumagamit ng cookies.',
    analyticsTitle: 'Bilang ng bisita',
    analyticsBody:
      'Gumagamit kami ng Cloudflare Web Analytics, na walang cookies at hindi ka kinikilala, para bilangin ang mga pagbisita at page view. Hindi nito nakikita ang tina-type mo. Kung nagpapadala ang browser mo ng Do Not Track o Global Privacy Control, hindi ito nilo-load.',
    securityTitle: 'Seguridad',
    securityBody:
      'Naka-host ang site sa Cloudflare, na nagpoprotekta rito laban sa mga atake. Para dito, pinoproseso ng Cloudflare ang IP address ng mga bisita habang dumadaan. Hindi ito natatanggap o iniimbak ng GovTrabaho.',
    deleteTitle: 'Burahin ang iyong datos',
    deleteBody:
      'Burahin ang lahat ng PDS at kagustuhan na naka-imbak sa browser na ito. Hindi apektado ang mga file na na-save mo.',
    deleteButton: 'Burahin ang lahat ng datos sa browser na ito',
    deleteConfirm: 'Burahin ang lahat ng PDS sa browser na ito? Hindi na ito maibabalik.',
    deleted: 'Nabura na ang lahat ng datos sa browser na ito.',
  },
  about: {
    title: 'Tungkol sa GovTrabaho',
    body: 'Ang GovTrabaho ay libre at open-source na tool na tumutulong sa mga Pilipino na sagutan ang Personal Data Sheet (CS Form No. 212) at Work Experience Sheet na kailangan sa trabaho sa gobyerno. Sinusuportahan nito ang Revised 2026, 2025 at 2017.',
    contribute: 'Malugod na tinatanggap ang mga kontribusyon sa GitHub.',
  },
  notFound: {
    title: 'Hindi makita ang pahina',
    body: 'Walang pahinang ganito.',
    home: 'Pumunta sa home',
  },
  personal: personal.personal,
  family: family.family,
  education: education.education,
  eligibility: eligibility.eligibility,
  work: work.work,
  voluntary: voluntary.voluntary,
  learning: learning.learning,
  other: other.other,
  questions: questions.questions,
  references: references.references,
  signature: signature.signature,
  issues: {
    dateInvalid: 'Hindi ito wastong petsa. Gamitin ang {{format}}.',
    dateFuture: 'Nasa hinaharap ang petsang ito.',
    dateOrder: 'Mas maaga ang petsang ito kaysa sa petsa ng simula.',
    hoursPositive: 'Maglagay ng bilang ng oras na higit sa 0.',
    numberInvalid: 'Maglagay ng numero, hal. {{example}}.',
    telephoneFormat: 'Mga numero lang, kasama ang area code, hal. (02) 8123 4567.',
    yearInvalid: 'Gumamit ng 4 na digit na taon, hal. 2010.',
    yearFuture: 'Nasa hinaharap ang taong ito.',
    yearOrder: 'Mas maaga ang taong ito kaysa sa taon ng pagpasok.',
    abbreviation: 'Huwag paikliin. Isulat nang buo: {{list}}.',
    ...personal.issues,
    ...family.issues,
    ...education.issues,
    ...eligibility.issues,
    ...work.issues,
    ...voluntary.issues,
    ...learning.issues,
    ...other.issues,
    ...questions.issues,
    ...references.issues,
    ...signature.issues,
  },
};

export default fil;
