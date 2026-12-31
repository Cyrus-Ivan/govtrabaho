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
import wes from './fil/wes';
import review from './fil/review';
import compare from './fil/compare';

const fil: Messages = {
  app: {
    name: 'GovTrabaho',
    tagline: 'Pinadadali ang pag-apply sa trabaho sa gobyerno',
    skipToContent: 'Lumaktaw sa pangunahing nilalaman',
  },
  strip: {
    text: 'Libre at open-source · Nasa browser mo lang ang iyong datos',
    disclaimer: 'Hindi kaugnay ng Civil Service Commission',
  },
  nav: {
    home: 'Home',
    site: 'Site',
    builder: 'PDS & WES Builder',
    compare: 'Compare',
    backHome: 'Bumalik sa home',
    help: 'Tulong',
    privacy: 'Privacy',
    about: 'Tungkol',
    menu: 'Menu',
    sections: 'Mga bahagi',
    export: 'I-export',
  },
  file: {
    menu: 'File',
    new: 'Bagong PDS',
    open: 'Buksan ang file…',
    saveToFile: 'I-backup sa file…',
    saveShort: 'I-backup',
    state_unsaved: 'Wala pang backup',
    state_unsaved_hint:
      'Naka-save ang mga sagot mo sa device na ito, sa browser na ito lang. I-backup sa .govtrabaho file para hindi mawala, o para mailipat sa ibang device.',
    state_saved: 'May backup na',
    state_saved_hint:
      'May backup sa {{name}}. Dito ka patuloy na magtatrabaho; awtomatikong nase-save sa device na ito ang mga pagbabago.',
    state_changed: 'Luma na ang backup',
    state_changed_hint:
      'Naka-save ang mga sagot mo sa device na ito, pero wala sa {{name}} ang mga huli mong binago. Mag-backup muli para maisama ang mga ito.',
    export: 'I-export…',
    recent: 'Mga kamakailan sa browser na ito',
    untitled: 'PDS na walang pangalan',
    notSaved: 'Wala pang backup file',
    unsavedIn: 'Binago mula noong {{name}}',
    savedIn: 'May backup sa {{name}}',
    busy: 'Pinoproseso…',
    drop: 'Ihulog dito ang iyong .govtrabaho file para buksan',
    dropCompare: 'Ihulog dito ang mga .govtrabaho file para paghambingin',
    cancel: 'Kanselahin',
    close: 'Isara',
    save_title: 'I-backup ang iyong PDS',
    save_lead: 'Backup na mabubuksan sa kahit anong device.',
    save_name: 'Pangalan ng file',
    save_protect: 'Protektahan gamit ang passphrase',
    save_passphrase: 'Passphrase',
    save_confirm: 'Ulitin ang passphrase',
    save_passphraseHint:
      'Hindi bababa sa 8 character. Kapag nakalimutan mo ito, hindi na mabubuksan ang file. Walang paraan para i-reset ito.',
    save_tooShort: 'Gumamit ng hindi bababa sa 8 character.',
    save_mismatch: 'Hindi magkapareho ang mga passphrase.',
    save_aboutTitle: 'Ano ang .govtrabaho file?',
    save_aboutBody:
      'Nasa iisang file nito ang iyong mga sagot, litrato at pirma. Para magpatuloy sa kahit anong phone o computer, ilipat doon ang file, buksan ang GovTrabaho sa browser, at piliin ang “Buksan ang .govtrabaho file”. Hindi ito mabubuksan ng ibang app, gaya ng Word o Excel.',
    save_warning:
      'May personal na impormasyon mo ang file na ito. Ingatan ito at ibahagi lamang sa mga taong pinagkakatiwalaan mo.',
    save_picker: 'Pumili kung saan ise-save',
    save_download: 'I-download ang file',
    save_create: 'Gawin ang file',
    ready_title: 'Handa na ang file mo',
    ready_lead:
      'I-tap ang “Ibahagi / I-save sa…” at piliin ang “Save to Files” para maitago ito, o ipadala sa ibang app.',
    ready_leadDownload: 'I-tap ang “I-download ang file” para i-save ito sa device na ito.',
    ready_downloaded:
      'Kung magtanong ang browser, i-tap ang Download. Makikita ang file sa Files app, sa Downloads.',
    ready_refused: 'Hindi gumana ang pag-share. Gamitin ang “I-download ang file”.',
    ready_done: 'Tapos na',
    save_share: 'Ibahagi / I-save sa…',
    inAppBrowser:
      'Maaaring i-block ng browser sa loob ng app na ito ang mga download. Buksan ang menu nito, piliin ang “Open in browser”, at magpatuloy sa Chrome o Safari. Hindi kasamang lilipat ang mga sagot mo, kaya gawin ito bago magsimula.',
    save_failed: 'Hindi ma-save ang file. Subukang muli o pumili ng ibang lugar.',
    save_unsavable:
      'Hindi ma-save ang file dahil masyadong mahaba ang ilan sa iyong mga sagot. Paikliin ang mga ito at subukang muli.',
    pass_title: 'Protektado ang file na ito',
    pass_lead: 'Ilagay ang passphrase para sa {{name}}.',
    pass_wrong: 'Mali ang passphrase. Subukang muli.',
    pass_open: 'Buksan',
    conflict_title: 'May ibang pagbabago sa browser na ito',
    conflict_lead:
      'May mga pagbabago sa kopya ng PDS na ito sa browser na ito na wala sa {{name}}. Ano ang gusto mong gawin?',
    conflict_browser: 'Browser na ito: huling binago {{date}}',
    conflict_file: 'File: huling binago {{date}}',
    conflict_useFile: 'Gamitin ang file',
    conflict_useFileHint: 'Palitan ang kopya sa browser na ito ng laman ng file.',
    conflict_keepBrowser: 'Panatilihin ang bersyon sa browser na ito',
    conflict_keepBrowserHint:
      'Huwag pansinin ang file. Mag-save ng bagong file para may backup ang bersyong ito.',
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
    'error_storage-failed':
      'Hindi maitago ng browser na ito ang dokumento. Maaaring puno o naka-block ang storage nito. Isara ang private browsing o magbakante ng espasyo, saka buksan muli ang file.',
    error_refresh: 'I-refresh ang pahina',
    nudge_title: 'I-backup ang iyong PDS',
    nudge_body:
      'Naka-save ang mga sagot mo sa device na ito, sa browser na ito lang. Sa backup file, hindi mawawala ang mga ito kapag nabura ang data ng browser, at mabubuksan sa ibang device.',
    nudge_action: 'I-backup sa file',
    nudge_dismiss: 'Isara',
  },
  storage: {
    title: 'Hindi mabasa ang iyong mga dokumento',
    body: 'Naka-block o may problema ang storage ng browser na ito. Walang nabura. Umalis sa private browsing o payagan ang site data para sa pahinang ito, saka subukang muli.',
    retry: 'Subukang muli',
  },
  tabs: {
    changed_title: 'Binago rin ang dokumentong ito sa ibang tab',
    changed_body:
      'Para maprotektahan ang dalawang bersyon, hindi pa nase-save ang mga huling binago mo rito. Piliin kung ano ang gagawin sa mga ito.',
    deleted_title: 'Inalis ang dokumentong ito sa ibang tab',
    deleted_body: 'Wala na ito sa browser na ito. Maaari mo pa ring itabi ang nasa pahinang ito.',
    keep: 'Itabi ang akin bilang hiwalay na dokumento',
    load: 'Gamitin ang bersyon ng kabilang tab',
  },
  status: {
    savedBrowser: 'Naka-save sa device na ito',
    saving: 'Sine-save…',
    error: 'Hindi ma-save sa device na ito',
    notStarted: 'Hindi pa nagsisimula',
    unsavedFile: 'Wala pang backup file',
    errorShort: 'Hindi nase-save',
    errorHint:
      'Hindi ma-save sa device na ito ang mga binago mo. Mag-backup sa .govtrabaho file ngayon para hindi mawala ang mga ito.',
  },
  settings: {
    menu: 'Settings',
    language: 'Wika',
    formVersion: 'Bersyon ng form',
  },
  version: {
    current: 'Kasalukuyan',
    transition: 'Transisyon',
    superseded: 'Luma',
    menu: 'Bersyon',
    newTitle: 'Aling bersyon ng form ang kailangan mo?',
    newLead:
      'Sundin ang job posting o ang iyong ahensya. Mapapalitan mo ito mamaya nang hindi nawawala ang mga sagot mo.',
    hint_2026: 'Ang pinakabagong form. Ito ang piliin maliban kung iba ang hinihingi ng ahensya.',
    hint_2025: 'Tinatanggap lang habang nasa transisyon sa Revised 2026.',
    hint_2017: 'Napalitan na, pero may mga ahensyang humihingi pa rin nito.',
  },
  landing: {
    tabTitle: 'Libreng gawaan ng PDS at Work Experience Sheet',
    title: 'Mag-apply sa Trabaho sa Gobyerno nang Mas Madali',
    lead: 'Libreng tools para sa mga Pilipinong aplikante. Magsimula sa Personal Data Sheet: sagutan ito nang isang beses, itabi, at i-update sa bawat aplikasyon. Walang sign-up, at nasa browser mo lang ang iyong datos.',
    openBuilder: 'Buksan ang PDS Builder',
    continueNamed: 'Ituloy: {{name}}',
    featuresTitle: 'PDS & WES Builder',
    featuresLead:
      'Gawing madali ang iyong Personal Data Sheet at Work Experience Sheet, at i-export ang mga ito bilang PDF, Excel o Word.',
    easy: 'Madaling sagutan',
    easyBody:
      'Hindi kailangan ng Excel. Sagutin ang mga simpleng tanong sa phone o computer, at ang GovTrabaho na ang magpupuno ng form.',
    free: 'Libre, palagi',
    freeBody: 'Walang bayad, walang sign-up, walang ads. Open source sa ilalim ng MIT license.',
    private: 'Pribado mula umpisa',
    privateBody: 'Walang account, walang database. Hindi umaalis sa browser mo ang iyong PDS.',
    howTitle: 'Paano gamitin',
    how1: 'Magsimula o magbukas ng dokumento',
    how1Body:
      'Buksan ang PDS Builder at magsimula ng blangkong PDS sa bersyong kailangan mo, o buksan ang .govtrabaho file na na-save mo dati.',
    how2: 'Sagutan sa sarili mong oras',
    how2Body:
      'Puntahan ang mga bahagi sa anumang pagkakasunod. Awtomatikong naka-save ang trabaho mo sa browser na ito.',
    how3: 'Magtabi ng kopya',
    how3Body:
      'Nase-save ang iyong trabaho sa browser na ito habang nagta-type ka. Pindutin ang I-backup para mag-save ng .govtrabaho file bilang backup, o para maituloy sa ibang device.',
    compareLead:
      'Tingnan nang magkakatabi ang mga .govtrabaho file at basahin ang isang bahagi ng form, gaya ng karanasan sa trabaho, sa lahat ng ito.',
    compare1: 'Basahin nang magkatabi ang dalawang bersyon ng iyong PDS',
    compare2: 'Sabay na tingnan ang mga file ng ilang tao',
    compare3: 'Sa device mo lang binabasa ang mga file, hindi ina-upload o iniimbak',
    openCompare: 'Buksan ang Compare',
    helpTitle: 'Tulong',
    helpLead: 'Mga sagot sa mga madalas itanong.',
    moreHelp: 'Tingnan ang lahat ng paksa ng tulong',
    privacyTitle: 'Sa iyo lang ang iyong datos',
    privacyBody:
      'Walang account at walang database ang GovTrabaho. Nananatili sa browser mo at sa mga file na pinili mong i-save ang tina-type mo. Binibilang namin ang pagbisita gamit ang analytics na walang cookies, na hindi nakikita ang tina-type mo.',
    privacyLink: 'Basahin ang privacy statement',
    aboutTitle: 'Tungkol sa GovTrabaho',
    aboutBody:
      'Ang GovTrabaho ay libre at open-source na proyekto na nagpapadali sa mga Pilipino na mag-apply sa trabaho sa gobyerno. Independyente ito at hindi kaugnay o inendorso ng Civil Service Commission o anumang ahensya ng gobyerno.',
    aboutLink: 'Alamin pa ang tungkol sa GovTrabaho',
  },
  wizard: {
    stepOf: 'Hakbang {{current}} sa {{total}}',
    partOf: 'Bahagi {{current}} sa {{total}}: {{group}}',
    percentComplete: '{{percent}}% tapos na',
    groupProgress: '{{group}}: {{percent}}% tapos na',
    back: 'Bumalik',
    next: 'I-save at magpatuloy',
    finish: 'Pumunta sa review',
    attachment: 'Kalakip',
    previewTitle: 'Preview ng form',
  },
  doc: {
    title: 'Pangalan ng dokumento',
    rename: 'Palitan ang pangalan',
    menus: 'Mga menu ng dokumento',
    allDocuments: 'Lahat ng dokumento',
    makeCopy: 'Gumawa ng kopya',
    copyOf: '{{name}} (kopya)',
    erase: 'Tapusin at burahin sa computer na ito',
    eraseConfirm:
      'Alisin ang dokumentong ito, kasama ang larawan at pirma, sa browser na ito? Mananatili sa Downloads folder ang mga file na na-download mo. Kung hindi sa iyo ang computer, burahin din ang mga iyon.',
    eraseConfirmUnsaved:
      'Wala sa .govtrabaho file ang mga huli mong binago. Mawawala ang mga ito kung itutuloy mo. Alisin ang dokumentong ito, kasama ang larawan at pirma, sa browser na ito?',
    notFoundTitle: 'Hindi Makita ang Dokumento',
    notFoundBody:
      'Wala sa browser na ito ang dokumentong ito. Maaaring tinanggal ito, o ginawa sa ibang browser. Buksan ang .govtrabaho file nito para ituloy.',
  },
  docs: {
    home: 'Home ng GovTrabaho',
    toolName: 'PDS & WES Builder',
    search: 'Maghanap ng dokumento',
    clearSearch: 'I-clear ang paghahanap',
    newPds: 'Bagong PDS',
    openFile: 'Buksan ang .govtrabaho file',
    recent: 'Mga kamakailang dokumento',
    results: 'Mga resulta para sa “{{query}}”',
    sortName: 'Pangalan',
    sortUpdated: 'Huling binago',
    viewList: 'Listahan',
    viewGrid: 'Grid',
    empty: 'Wala pang dokumento sa browser na ito',
    emptyBody:
      'Magsimula ng blangkong PDS sa itaas, o magbukas ng .govtrabaho file. Sa browser na ito lang nakaimbak ang mga dokumento.',
    noResults: 'Walang dokumentong tugma sa hinanap mo',
    unreadableTitle: 'May mga dokumentong hindi mabuksan',
    unreadableBody:
      'Maaaring ginawa ang mga ito ng mas bagong bersyon ng GovTrabaho. I-refresh muna ang pahina. Kung hindi pa rin mabuksan, i-download ang datos bago alisin ang mga ito.',
    unreadableItem: 'Dokumentong huling binago {{date}}',
    unreadableDownload: 'I-download ang datos',
    unreadableRemoveConfirm:
      'Alisin ang dokumentong ito sa browser na ito? Hindi na ito maibabalik.',
    storageNote:
      'Sa browser na ito lang nakaimbak ang mga dokumento. Mag-save ng .govtrabaho file para magtabi ng kopya o ituloy sa ibang device.',
    actionsFor: 'Iba pang aksyon para sa {{name}}',
    open: 'Buksan',
    rename: 'Palitan ang pangalan',
    download: 'I-backup sa file…',
    remove: 'Alisin sa browser na ito',
    removeConfirm:
      'Alisin ang “{{name}}” sa browser na ito? Hindi apektado ang mga na-save na .govtrabaho file. Hindi na ito maibabalik.',
  },
  groups: {
    about: 'Tungkol sa Iyo',
    education: 'Edukasyon at Eligibility',
    experience: 'Karanasan',
    declarations: 'Mga Deklarasyon at ID',
    finish: 'Pagtatapos',
  },
  steps: {
    personal: {
      title: 'Personal na Impormasyon',
      description: 'Pangalan, kapanganakan, mga ID, at contact information.',
    },
    family: { title: 'Pamilya', description: 'Asawa, magulang, at mga anak.' },
    education: {
      title: 'Edukasyon',
      description: 'Mga paaralang pinasukan, mula elementarya hanggang graduate studies.',
    },
    eligibility: {
      title: 'Civil Service Eligibility',
      description: 'Mga eligibility, board o bar rating, at lisensya.',
    },
    work: {
      title: 'Karanasan sa Trabaho',
      description: 'Lahat ng trabaho sa gobyerno at pribado, simula sa pinakabago.',
    },
    voluntary: {
      title: 'Boluntaryong Gawain',
      description: 'Mga civic, non-government, at volunteer na organisasyon.',
    },
    learning: {
      title: 'Learning and Development',
      description: 'Mga training at programang dinaluhan.',
    },
    other: {
      title: 'Iba Pang Impormasyon',
      description: 'Mga kasanayan, libangan, parangal, at membership.',
    },
    questions: {
      title: 'Mga Tanong 34 hanggang 40',
      description: 'Mga Oo/Hindi na tanong tungkol sa kamag-anak, kaso, at estado.',
    },
    references: {
      title: 'Mga Reference at ID',
      description: 'Tatlong reference at isang government-issued ID.',
    },
    signature: {
      title: 'Litrato at Pirma',
      description: 'Passport-size na litrato at iyong e-signature.',
    },
    wes: {
      title: 'Work Experience Sheet',
      description: 'Mga tungkulin at nagawa sa mga trabahong may kaugnayan sa posisyon.',
    },
    review: {
      title: 'Review at Export',
      description: 'Suriin ang mga isyu, pumili ng bersyon at format, at i-download.',
    },
  },
  list: {
    moveUp: 'Iakyat ang {{title}}',
    moveDown: 'Ibaba ang {{title}}',
    remove: 'Alisin ang {{title}}',
    added: 'Naidagdag ang {{title}}.',
    removed: 'Naalis ang {{title}}.',
    undo: 'Ibalik',
    undoRemove: 'Ibalik ang {{title}}',
    restored: 'Naibalik ang {{title}}.',
    moved: 'Nailipat ang {{title}} sa posisyon {{position}}.',
    sorted: 'Naayos ang listahan.',
  },
  form: {
    openCalendar: 'Buksan ang kalendaryo',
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
    paperSize: 'Laki ng papel',
    letterCase: 'Mga titik sa PDS',
    caseUpper: 'LAHAT MALAKI',
    caseTyped: 'Ayon sa na-type',
    customPaper: 'Custom ({{widthMm}} × {{heightMm}} mm)',
    print: 'I-print',
    export: 'I-export',
    exportPdsPdf: 'PDS - PDF na dokumento (.pdf)',
    exportWesPdf: 'WES - PDF na dokumento (.pdf)',
    exportBoth: 'PDS at WES - PDF na dokumento (.pdf)',
    exportExcel: 'PDS - Opisyal na Excel workbook (.xlsx)',
    exportWord: 'WES - Word na dokumento (.docx)',
    toSubmit: 'Para isumite',
    documents: 'Form na ipapakita',
    docPds: 'PDS',
    docWes: 'Work Experience Sheet',
    exportFile: 'Backup file (.govtrabaho)',
    exporting: 'Ine-export…',
    exportFailed: 'Hindi nagawa ang file. Pakisubukang muli.',
    incomplete: '{{count}} sa {{total}} na bahagi ang hindi pa napupunan',
    incompleteShow: 'Ipakita',
    incompleteHide: 'Itago',
    incompleteHint:
      'Puwede mo pa ring i-print o i-export. Pumunta sa isang bahagi para tapusin ito:',
    confirmTitle: 'May mga bahaging hindi pa napupunan',
    confirmLead:
      'May mga walang laman pa sa mga bahaging ito. Iiwang blangko ang mga puwang nila sa form.',
    printAnyway: 'I-print pa rin',
    exportAnyway: 'I-export pa rin',
    goBack: 'Bumalik',
    loading: 'Nilo-load ang form…',
    failed:
      'Hindi ma-load ang preview ng form. Tingnan ang iyong koneksyon at i-refresh ang pahina.',
    clipped:
      'Sa aktuwal na laki, hindi kasya ang pahinang ito sa napiling papel. Piliin ang “fit to page” para buo itong mai-print.',
    childrenOverflow:
      'Naglista ka ng {{count}} anak. {{rows}} lang ang kasya sa pahina 1; ang iba ay nasa karagdagang sheet (C5) pagkatapos ng pahina 4.',
    educationOverflow:
      '{{level}}: {{count}} paaralan. Isa lang ang kasya sa pahina 1; ang iba ay nasa karagdagang sheet (C6) pagkatapos ng pahina 4.',
    eligibilityOverflow:
      'Naglista ka ng {{count}} eligibility. {{rows}} lang ang kasya sa pahina 2; ang iba ay nasa karagdagang sheet (C7) pagkatapos ng pahina 4.',
    workOverflow:
      'Naglista ka ng {{count}} trabaho. {{rows}} lang ang kasya sa pahina 2; ang iba ay nasa karagdagang sheet (C8) pagkatapos ng pahina 4.',
    voluntaryOverflow:
      'Naglista ka ng {{count}} boluntaryong gawain. {{rows}} lang ang kasya sa pahina 3; ang iba ay nasa karagdagang sheet (C9) pagkatapos ng pahina 4.',
    learningOverflow:
      'Naglista ka ng {{count}} training. {{rows}} lang ang kasya sa pahina 3; ang iba ay nasa karagdagang sheet (C10) pagkatapos ng pahina 4.',
    signByHand:
      'Pirmang sulat-kamay ang hinihingi ng form na 2017: pagka-print, pirmahan ang pahina 1, 2 at 3. Nasa pahina 4 lang ang iyong e-signature.',
    unprintable:
      'Hindi maipi-print sa form ang mga karakter na ito at lalabas na “?”: {{characters}}. Pakipalitan ang mga ito sa iyong mga sagot.',
    answerAttached:
      '{{item}}: masyadong mahaba ang sagot na ito para sa puwang nito, kahit maliit ang letra. Simula lang nito ang nasa form, at buo ito sa kalakip na sheet pagkatapos ng form (blg. {{n}}).',
    otherOverflow:
      '{{list}}: {{count}} item. {{rows}} lang ang kasya sa pahina 3; ang iba ay nasa karagdagang sheet (C11) pagkatapos ng pahina 4.',
  },
  footer: {
    disclaimer:
      'Ang GovTrabaho ay libre, independyente, at open-source na proyekto. Hindi ito kaugnay o inendorso ng Civil Service Commission o anumang ahensya ng gobyerno. Laging alamin kung anong bersyon ng form ang hinihingi ng ahensya.',
    official: 'Opisyal na CSC forms',
    source: 'Source code',
    license: 'MIT License',
    thirdParty: 'Mga lisensya ng iba',
    design: 'Disenyo batay sa BetterGov.ph Kapwa design system',
  },
  report: {
    title: 'Mag-report ng problema',
    lead: 'Magbubukas ito ng pampublikong report sa GitHub, kung saan kailangan mo ng account. Ang mga detalye lang sa ibaba ang nakalagay. Walang kasama mula sa iyong PDS. Huwag magdagdag ng personal na detalye.',
    open: 'Magpatuloy sa GitHub',
  },
  privacy: {
    title: 'Privacy',
    lead: 'Ginawa ang GovTrabaho para hindi namin makita kailanman ang iyong personal na datos.',
    dataTitle: 'Ang datos ng iyong PDS',
    dataBody:
      'Lahat ng tina-type mo, kasama ang litrato at pirma, ay nakaimbak lamang sa browser na ito (IndexedDB) at sa mga file na pinili mong i-save. Walang account at walang database. Walang ipinapadala sa anumang server. Ang mga file na binuksan sa Compare ay binabasa lang sa device na ito at hindi iniimbak.',
    prefsTitle: 'Mga kagustuhan',
    prefsBody:
      'Tinatandaan ang iyong wika at laki ng papel sa local storage ng browser na ito. Hindi kami gumagamit ng cookies.',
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
  help: {
    title: 'Tulong',
    lead: 'Mga sagot sa mga karaniwang tanong tungkol sa GovTrabaho at sa PDS & WES Builder.',
    groups: {
      start: 'Pagsisimula',
      filling: 'Pagsagot ng iyong PDS',
      saving: 'Pag-save at mga file',
      privacy: 'Privacy',
      other: 'Iba pang tanong',
    },
    faq: {
      whatPds: {
        q: 'Ano ang PDS?',
        a: 'Ang Personal Data Sheet (CS Form No. 212) ay ang form na hinihingi ng Civil Service Commission sa bawat nag-a-apply sa trabaho sa gobyerno. Nakalagay rito ang iyong personal na impormasyon, pamilya, edukasyon, eligibility, karanasan sa trabaho, mga training at references.',
      },
      account: {
        q: 'Kailangan ko ba ng account?',
        a: 'Hindi. Walang sign-up at walang login. Buksan ang PDS & WES Builder at magsimula.',
      },
      free: {
        q: 'Libre ba ang GovTrabaho?',
        a: 'Oo, buong-buo. Walang bayad, walang ads at walang watermark. Open source ang code sa ilalim ng MIT license.',
      },
      phone: {
        q: 'Magagamit ko ba ito sa phone?',
        a: 'Oo. Gumagana ang GovTrabaho sa phone, tablet at computer. Para makita ang form kung paano ito ipi-print, at para i-print o i-export ito, pindutin ang I-export sa itaas.',
      },
      version: {
        q: 'Aling bersyon ang dapat kong gamitin?',
        a: 'Ang Revised 2026 ang kasalukuyang form (CSC MC No. 05, s. 2026). May ilang ahensya na humihingi pa ng lumang bersyon. Laging sundin ang job posting.',
      },
      order: {
        q: 'Kailangan ko bang sagutan ang mga bahagi nang sunod-sunod?',
        a: 'Hindi. Buksan ang listahan ng mga bahagi at pumunta sa kahit anong bahagi. Makikita sa bawat bahagi kung gaano na karami ang tapos.',
      },
      na: {
        q: 'Paano kung hindi angkop sa akin ang isang tanong?',
        a: 'Markahan ito bilang hindi angkop kung pinapayagan ng form. Ipi-print ng GovTrabaho ang “N/A” sa lugar nito, ayon sa tagubilin ng form.',
      },
      switchVersion: {
        q: 'Ano ang mangyayari sa mga sagot ko kapag nagpalit ako ng bersyon?',
        a: 'Walang nawawala. Ipinapakita ng bawat bersyon ang mga field na ginagamit nito. Naiitabi ang mga sagot sa mga field na wala sa isang bersyon at bumabalik kapag nagpalit ka ulit. Magpalit nito sa Review at Export, o mula sa menu (☰) sa itaas ng editor, sa ilalim ng Bersyon.',
      },
      wes: {
        q: 'Ano ang Work Experience Sheet?',
        a: 'Kalakip ng PDS na naglalarawan ng iyong mga tungkulin at nagawa sa mga trabahong may kaugnayan sa posisyon. Kinukuha ng GovTrabaho ang mga petsa, posisyon at ahensya mula sa iyong Karanasan sa Trabaho, kaya mga detalye na lang ang idadagdag mo. Buksan ito mula sa Export sa editor, o sa hakbang na Review.',
      },
      overflow: {
        q: 'Paano kung hindi kasya ang mga entry ko sa form?',
        a: 'Ipi-print ang mga ito sa mga karagdagang sheet pagkatapos ng pahina 4, na may mga pangalang gaya ng sa gabay ng form (C5 hanggang C11). Wala kang kailangang gawin: kusa silang naidaragdag sa preview, print, PDF at Excel file.',
      },
      letterCase: {
        q: 'Bakit malalaking titik ang nasa PDS ko?',
        a: 'Malalaking titik ang ginagamit ng GovTrabaho sa PDS maliban kung iba ang piliin mo. Para i-print ang mga sagot ayon sa pagka-type mo, piliin ang Ayon sa na-type sa Review at Export, o pindutin ang button ng mga titik sa itaas ng preview ng form. Nase-save ang napili kasama ng dokumento. Laging ayon sa na-type ang mga email address at ang Work Experience Sheet.',
      },
      formats: {
        q: 'Aling file ang dapat kong isumite?',
        a: 'Magtanong muna sa iyong ahensya. Dapat sagutan ang Revised 2026 na PDS sa MS Excel format, kaya i-export ito bilang opisyal na Excel workbook. Mainam ang PDF para sa pag-print at pagsuri ng layout. Mae-export ang Work Experience Sheet bilang PDF o Word.',
      },
      photo: {
        q: 'Anong litrato ang dapat kong gamitin?',
        a: 'Isang bagong passport-size na ID photo, ayon sa hinihingi ng form. Kumuha gamit ang camera o mag-upload, at i-crop sa hugis na passport-size.',
      },
      saving: {
        q: 'Saan naka-save ang trabaho ko?',
        a: 'Sa browser na ito lang, at sa anumang .govtrabaho file na i-save mo. Walang ina-upload. Nakalista sa PDS & WES Builder ang bawat dokumentong nasa browser na ito.',
      },
      device: {
        q: 'Paano ko itutuloy sa ibang device?',
        a: 'Mag-save ng .govtrabaho file (I-backup, sa itaas ng editor), ilipat ito sa kabilang device (halimbawa sa Drive, Messenger, o USB drive), at buksan ito sa PDS & WES Builder o i-drag sa pahina.',
      },
      saveAs: {
        q: 'Ang .govtrabaho file ba ang ginagamit ko habang nagtatrabaho?',
        a: 'Hindi. Ang kopya sa browser na ito ang ginagamit mo, at kusa itong nase-save habang nagta-type ka. Backup ang .govtrabaho file: bawat save ay gumagawa ng bagong file na may lahat hanggang sa sandaling iyon. Makikita sa itaas kung Wala pang backup, May backup na (nasa huling file ang lahat), o Luma na ang backup (mag-backup muli para maisama ang pinakabagong mga binago).',
      },
      conflict: {
        q: 'Bakit ako tinatanong kung aling bersyon ang itatabi kapag nagbukas ako ng file?',
        a: 'May mas bagong pagbabago sa browser na ito kaysa sa file na binuksan mo. Gamitin ang file, panatilihin ang bersyon sa browser na ito, o buksan ang file bilang hiwalay na kopya para maitabi ang dalawa.',
      },
      multiple: {
        q: 'Puwede ba akong magtabi ng higit sa isang PDS?',
        a: 'Oo. Nakalista sa PDS & WES Builder ang bawat dokumento sa browser na ito. Gamitin ang Gumawa ng kopya para iangkop ang PDS sa ibang aplikasyon.',
      },
      compare: {
        q: 'Puwede ko bang tingnan nang magkakatabi ang ilang PDS file?',
        a: 'Oo. Buksan ang Compare mula sa home page at idagdag ang mga .govtrabaho file, gaya ng mga bersyon ng sarili mong PDS. Hindi iniimbak sa browser na ito ang mga file.',
      },
      remove: {
        q: 'Paano ko buburahin ang isang PDS?',
        a: 'Sa PDS & WES Builder, buksan ang menu ng dokumento (⋮) at piliin ang Alisin sa browser na ito. Para burahin ang lahat nang sabay, gamitin ang button sa pahina ng privacy statement. Hindi apektado ang mga file na na-save mo.',
      },
      clear: {
        q: 'Ano ang mangyayari kapag binura ko ang data ng browser?',
        a: 'Mabubura rin ang mga dokumentong nasa browser. Mag-save ng .govtrabaho file para may kopyang hindi nakadepende sa browser.',
      },
      passphrase: {
        q: 'Paano kung makalimutan ko ang passphrase ng file?',
        a: 'Hindi mabubuksan ang protektadong file nang walang passphrase, at walang paraan para i-reset ito. Itago ito sa ligtas na lugar.',
      },
      see: {
        q: 'Nakikita ba ng GovTrabaho ang tina-type ko?',
        a: 'Hindi. Walang server na tumatanggap ng iyong datos. Nananatili ang lahat sa browser mo at sa mga file na pinili mong i-save.',
      },
      analytics: {
        q: 'Sinusubaybayan ba ninyo ako?',
        a: 'Binibilang namin ang mga pagbisita gamit ang Cloudflare Web Analytics, na walang cookies at hindi ka kinikilala. Naka-off ito kapag nagpapadala ang browser mo ng Do Not Track o Global Privacy Control.',
      },
      official: {
        q: 'Opisyal ba ang GovTrabaho?',
        a: 'Hindi. Independyenteng proyekto ito, hindi kaugnay o inendorso ng Civil Service Commission o anumang ahensya ng gobyerno. Laging alamin kung ano ang hinihingi ng job posting.',
      },
      problem: {
        q: 'May hindi gumagana. Ano ang dapat kong gawin?',
        a: 'I-refresh muna ang pahina. Naiitabi ang trabaho mo sa browser na ito. Kung hindi pa rin maayos, gamitin ang Mag-report ng problema sa dulo ng pahinang ito.',
      },
    },
  },
  about: {
    title: 'Tungkol sa GovTrabaho',
    lead: 'Ang GovTrabaho ay libre at open-source na proyekto na nagpapadali sa mga Pilipino na mag-apply sa trabaho sa gobyerno.',
    whyTitle: 'Bakit GovTrabaho',
    whyBody:
      'Ang pag-apply sa ahensya ng gobyerno ay nangangahulugan ng paulit-ulit na pagsagot sa mahahabang form, madalas sulat-kamay o sa spreadsheet na mahirap gamitin sa phone. Ginagawa itong may gabay at madaling gamitin sa phone ng GovTrabaho, itinatabi ang iyong mga sagot para magamit ulit, at hindi ka kailanman hinihingan ng personal na datos.',
    todayTitle: 'Ang ginagawa nito ngayon',
    todayBody:
      'Ginagabayan ka ng PDS & WES Builder sa bawat bahagi ng Personal Data Sheet (CS Form No. 212) sa Revised 2026, 2025 at 2017, may live preview ng opisyal na layout, ID photo at e-signature, Work Experience Sheet, mga karagdagang sheet, pag-export sa PDF, Excel at Word, awtomatikong pag-save sa browser, at mga .govtrabaho save file na mabubuksan kahit saan.',
    privacyTitle: 'Pribado mula umpisa',
    privacyBody:
      'Walang account at walang database ang GovTrabaho. Nananatili sa browser mo at sa mga file na pinili mong i-save ang tina-type mo.',
    openTitle: 'Libre at open source',
    openBody:
      'Libreng gamitin ang GovTrabaho, walang bayad, ads o watermark. Pampubliko ang source code nito sa ilalim ng MIT license, kaya kahit sino ay puwedeng tumingin kung paano ito gumagana, gamitin ito, o pagandahin ito.',
    sourceLink: 'Source code sa GitHub',
    contributeTitle: 'Tumulong',
    contributeBody:
      'Malugod na tinatanggap ang lahat ng gustong tumulong: mag-report ng problema, magmungkahi ng pagpapabuti, pagandahin ang salin sa Filipino, o magpadala ng code. Sumusunod sa contributing guide ang mga kontribusyon ng code.',
    issuesLink: 'Mag-report ng problema o magmungkahi ng ideya',
    contributingLink: 'Basahin ang contributing guide',
    securityTitle: 'Mag-report ng isyu sa seguridad',
    securityBody:
      'Kung may makita kang problema sa seguridad o privacy, i-report ito nang pribado sa halip na magbukas ng pampublikong isyu.',
    securityLink: 'Paano mag-report ng isyu sa seguridad',
    builtTitle: 'Paano ito ginawa',
    builtBody:
      'Ang GovTrabaho ay web app na buong tumatakbo sa iyong browser, ginawa gamit ang React at TypeScript. Batay ang disenyo nito sa Kapwa design system ng BetterGov.ph. Naka-host ito sa Cloudflare.',
    designLink: 'Kapwa design system',
    makerTitle: 'Sino ang gumagawa ng GovTrabaho',
    makerBody:
      'Ginawa at pinapanatili ang GovTrabaho ni Cyrus Ivan H. Cruz, sa tulong ng mga contributor.',
    independentTitle: 'Independyenteng proyekto',
    independentBody:
      'Hindi kaugnay o inendorso ng Civil Service Commission o anumang ahensya ng gobyerno ang GovTrabaho. Inilalathala ng CSC ang mga opisyal na form.',
    officialLink: 'Opisyal na CSC forms',
  },
  crash: {
    title: 'Hindi Maipakita ang Pahinang Ito',
    body: 'Maaaring may bagong bersyon ang GovTrabaho o naputol ang koneksyon. Nasa browser na ito pa rin ang iyong mga dokumento. I-reload ang pahina para magpatuloy.',
    reload: 'I-reload ang pahina',
  },
  notFound: {
    title: 'Hindi Makita ang Pahina',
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
  wes: wes.wes,
  review: review.review,
  compare: compare.compare,
  issues: {
    dateInvalid: 'Hindi ito wastong petsa. Gamitin ang {{format}}.',
    dateFuture: 'Nasa hinaharap ang petsang ito.',
    dateOrder: 'Mas maaga ang petsang ito kaysa sa petsa ng simula.',
    dateTooOld: 'Suriin ang taon: mas maaga sa 1900 ang petsang ito.',
    hoursPositive: 'Maglagay ng bilang ng oras na higit sa 0.',
    numberInvalid: 'Maglagay ng numero, hal. {{example}}.',
    telephoneFormat:
      'Gumamit ng mga numero kasama ang area code, hal. (02) 8123 4567 o (02) 8123 4567 loc. 123.',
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
    ...wes.issues,
  },
};

export default fil;
