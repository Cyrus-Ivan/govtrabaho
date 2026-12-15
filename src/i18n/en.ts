import type { DeepStrings } from './types';
import personal from './en/personal';
import family from './en/family';
import education from './en/education';
import eligibility from './en/eligibility';
import work from './en/work';
import voluntary from './en/voluntary';
import learning from './en/learning';
import other from './en/other';
import questions from './en/questions';
import references from './en/references';
import signature from './en/signature';

const en = {
  app: {
    name: 'GovTrabaho',
    tagline: 'Free PDS and WES builder',
    skipToContent: 'Skip to main content',
  },
  strip: {
    text: 'Free and open-source · Your data stays in your browser',
    disclaimer: 'Not affiliated with the Civil Service Commission',
  },
  nav: {
    home: 'Home',
    builder: 'PDS Builder',
    privacy: 'Privacy',
    about: 'About',
    menu: 'Menu',
    sections: 'Sections',
    preview: 'Preview',
    form: 'Form',
  },
  file: {
    menu: 'File',
    new: 'New PDS',
    open: 'Open file…',
    save: 'Save file',
    saveAs: 'Save as…',
    export: 'Export…',
    comingSoon: 'Coming soon',
    recent: 'Recent in this browser',
    untitled: 'Untitled PDS',
    notSaved: 'Not saved to a file',
    unsavedIn: 'Unsaved changes in {{name}}',
    savedIn: 'Saved in {{name}}',
    busy: 'Working…',
    drop: 'Drop your .govtrabaho file to open it',
    cancel: 'Cancel',
    close: 'Close',
    save_title: 'Save your PDS to a file',
    save_lead: 'Keep this file to continue on any device. Open it in GovTrabaho anytime.',
    save_name: 'File name',
    save_protect: 'Protect with a passphrase',
    save_passphrase: 'Passphrase',
    save_confirm: 'Confirm passphrase',
    save_passphraseHint:
      'At least 8 characters. If you forget it, the file cannot be opened. There is no way to reset it.',
    save_tooShort: 'Use at least 8 characters.',
    save_mismatch: 'The passphrases do not match.',
    save_warning:
      'This file contains your personal information. Keep it safe and share it only with people you trust.',
    save_picker: 'Choose where to save',
    save_download: 'Download file',
    save_share: 'Share / Save to…',
    save_failed: 'Could not save the file. Try again or choose another location.',
    save_unsavable:
      'Could not save the file because some of your answers are too long. Shorten them and try again.',
    pass_title: 'This file is protected',
    pass_lead: 'Enter the passphrase for {{name}}.',
    pass_wrong: 'Wrong passphrase. Try again.',
    pass_open: 'Open',
    conflict_title: 'This browser has newer changes',
    conflict_lead:
      '{{name}} is older than the copy of this PDS in this browser. What would you like to do?',
    conflict_browser: 'This browser: last changed {{date}}',
    conflict_file: 'File: last changed {{date}}',
    conflict_useFile: 'Use the file',
    conflict_useFileHint: 'Replace this browser’s copy with the file.',
    conflict_keepBrowser: 'Keep this browser’s version',
    conflict_keepBrowserHint: 'Ignore the older file. Save again to update it.',
    conflict_copy: 'Open as a separate copy',
    conflict_copyHint: 'Keep both. The file opens as a new PDS.',
    error_title: 'Could not open this file',
    'error_too-large': 'The file is too large (over 20 MB). It may not be a GovTrabaho file.',
    'error_not-govtrabaho':
      'This is not a GovTrabaho file. Choose a file that ends in .govtrabaho.',
    error_corrupt:
      'The file is damaged or was changed outside GovTrabaho, so it cannot be trusted. Try another copy.',
    'error_newer-version':
      'This file was made with a newer version of GovTrabaho. Refresh the page to update, then try again.',
    'error_wrong-passphrase': 'Wrong passphrase.',
    error_invalid: 'The file contains data GovTrabaho cannot read. It may be damaged.',
    error_cancelled: 'Opening was cancelled.',
    error_unsavable: 'Some of your answers are too long to save. Shorten them and try again.',
    'error_save-failed': 'Could not save the file. Try again or choose another location.',
    error_refresh: 'Refresh page',
    nudge_title: 'Keep a copy of your PDS',
    nudge_body:
      'Your work is saved in this browser only. Save a .govtrabaho file to continue on another device or keep a backup.',
    nudge_action: 'Save file',
    nudge_dismiss: 'Dismiss',
  },
  status: {
    savedBrowser: 'Saved in this browser',
    saving: 'Saving…',
    error: 'Could not save in this browser',
    notStarted: 'Not started',
    unsavedFile: 'Not saved to a file yet',
  },
  settings: {
    language: 'Language',
    theme: 'Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    formVersion: 'Form version',
  },
  version: {
    current: 'Current',
    transition: 'Transition',
    superseded: 'Older',
  },
  landing: {
    title: 'Fill out your PDS in minutes. Free.',
    lead: 'Fill out the Personal Data Sheet (CS Form No. 212) and Work Experience Sheet with a guided form, then download them in the official layout. No sign-up. Your data never leaves your device.',
    start: 'Start my PDS',
    continue: 'Continue where you left off',
    continueNamed: 'Continue: {{name}}',
    open: 'Open a saved file',
    valuesTitle: 'Why GovTrabaho',
    free: 'Free, always',
    freeBody:
      'No payment, no sign-up, no watermark. The code is open source under the MIT license.',
    private: 'Private by design',
    privateBody:
      'Everything happens in your browser. We have no database, so we never see your PDS.',
    versions: 'Any version, any format',
    versionsBody:
      'Revised 2026, 2025 or 2017, exported to PDF, Excel or Word in the official layout.',
    mobile: 'Works on your phone',
    mobileBody: 'Made for phones, tablets and computers. Continue anytime with your own save file.',
    versionTitle: 'Which version should I use?',
    versionBody:
      'Revised 2026 is the current form (CSC MC No. 05, s. 2026). Some agencies still ask for an older version. Always follow the job posting.',
    savingTitle: 'How saving works',
    savingBody:
      'Your work is saved automatically in this browser. To continue on another device, or to keep a safe copy, use File → Save to keep a .govtrabaho file, then open it here anytime, like a document.',
  },
  wizard: {
    stepOf: 'Step {{current}} of {{total}}',
    partOf: 'Part {{current}} of {{total}}: {{group}}',
    percentComplete: '{{percent}}% complete',
    groupProgress: '{{group}}: {{percent}}% complete',
    back: 'Back',
    next: 'Save & continue',
    finish: 'Go to review',
    placeholder: 'This section is being built. Fields for this part of the form are coming soon.',
    previewTitle: 'Form preview',
    noProfileTitle: 'Start a new PDS',
    noProfileBody: 'There is no PDS on this device yet.',
  },
  groups: {
    about: 'About you',
    education: 'Education & eligibility',
    experience: 'Experience',
    declarations: 'Declarations & ID',
    finish: 'Finish',
  },
  steps: {
    personal: {
      title: 'Personal information',
      description: 'Your name, birth details, IDs, and contact information.',
    },
    family: { title: 'Family background', description: 'Spouse, parents, and children.' },
    education: {
      title: 'Educational background',
      description: 'Schools you attended, from elementary to graduate studies.',
    },
    eligibility: {
      title: 'Civil service eligibility',
      description: 'Eligibilities, board or bar ratings, and licenses.',
    },
    work: {
      title: 'Work experience',
      description: 'All government and private jobs, starting with the most recent.',
    },
    voluntary: {
      title: 'Voluntary work',
      description: 'Civic, non-government, and volunteer organizations.',
    },
    learning: {
      title: 'Learning and development',
      description: 'Trainings and programs you attended.',
    },
    other: {
      title: 'Other information',
      description: 'Skills, hobbies, recognitions, and memberships.',
    },
    questions: {
      title: 'Questions 34 to 40',
      description: 'Yes/No questions about relationships, cases, and status.',
    },
    references: {
      title: 'References and ID',
      description: 'Three references and a government-issued ID.',
    },
    signature: {
      title: 'Photo and signature',
      description: 'Passport-size photo and your e-signature.',
    },
    wes: {
      title: 'Work Experience Sheet',
      description: 'Duties and accomplishments for jobs relevant to the position.',
    },
    review: {
      title: 'Review and export',
      description: 'Check for issues, choose a version and format, then download.',
    },
  },
  list: {
    moveUp: 'Move {{title}} up',
    moveDown: 'Move {{title}} down',
    remove: 'Remove {{title}}',
    added: '{{title}} added.',
    removed: '{{title}} removed.',
    moved: '{{title}} moved to position {{position}}.',
    sorted: 'List sorted.',
  },
  form: {
    yes: 'Yes',
    no: 'No',
    useToday: 'Use today',
  },
  preview: {
    page: 'Page {{n}} of {{total}}',
    pageLabel: 'Page {{n}} of {{total}} of {{title}}, with your answers filled in',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fitWidth: 'Fit to width',
    loading: 'Loading the form…',
    failed: 'The form preview could not be loaded. Check your connection and refresh the page.',
    clipped:
      'At actual size this page does not fit on the selected paper. Choose “fit to page” to print it whole.',
    childrenOverflow:
      'You listed {{count}} children. Page 1 holds {{rows}}; the rest will be printed on a continuation sheet.',
    educationOverflow:
      '{{level}}: {{count}} schools. Page 1 holds one; the others will be printed on a continuation sheet.',
    eligibilityOverflow:
      'You listed {{count}} eligibilities. Page 2 holds {{rows}}; the rest will be printed on a continuation sheet (C7).',
    workOverflow:
      'You listed {{count}} jobs. Page 2 holds {{rows}}; the rest will be printed on a continuation sheet (C8).',
    voluntaryOverflow:
      'You listed {{count}} voluntary work entries. Page 3 holds {{rows}}; the rest will be printed on a continuation sheet (C9).',
    learningOverflow:
      'You listed {{count}} trainings. Page 3 holds {{rows}}; the rest will be printed on a continuation sheet (C10).',
    otherOverflow:
      '{{list}}: {{count}} items. Page 3 holds {{rows}}; the rest will be printed on a continuation sheet (C11).',
  },
  footer: {
    disclaimer:
      'GovTrabaho is a free, independent, open-source project. It is not affiliated with or endorsed by the Civil Service Commission or any government agency. Always check which form version your target agency requires.',
    official: 'Official CSC forms',
    source: 'Source code',
    license: 'MIT License',
    design: 'Design based on the BetterGov.ph Kapwa design system',
  },
  privacy: {
    title: 'Privacy',
    lead: 'GovTrabaho is built so that we never see your personal data.',
    dataTitle: 'Your PDS data',
    dataBody:
      'Everything you type, including your photo and signature, is stored only in this browser (IndexedDB) and in files you choose to save. There is no account and no database. Nothing you enter is sent to any server.',
    prefsTitle: 'Preferences',
    prefsBody:
      'Your language, theme and paper size are remembered in this browser’s local storage. We do not use cookies.',
    analyticsTitle: 'Visitor counts',
    analyticsBody:
      'We use Cloudflare Web Analytics, which does not use cookies or identify you, to count visits and page views. It never sees what you type. If your browser sends Do Not Track or Global Privacy Control, analytics are not loaded.',
    securityTitle: 'Security',
    securityBody:
      'The site is hosted on Cloudflare, which protects it from attacks. To do this, Cloudflare processes visitors’ IP addresses in transit. GovTrabaho does not receive or store them.',
    deleteTitle: 'Delete your data',
    deleteBody:
      'Remove every PDS and preference stored in this browser. Files you saved are not affected.',
    deleteButton: 'Delete all data in this browser',
    deleteConfirm: 'Delete all PDS data in this browser? This cannot be undone.',
    deleted: 'All data in this browser was deleted.',
  },
  about: {
    title: 'About GovTrabaho',
    body: 'GovTrabaho is a free, open-source tool that helps Filipinos fill out the Personal Data Sheet (CS Form No. 212) and Work Experience Sheet needed for government jobs. It supports the Revised 2026, 2025 and 2017 forms.',
    contribute: 'Contributions are welcome on GitHub.',
  },
  notFound: {
    title: 'Page not found',
    body: 'The page you are looking for does not exist.',
    home: 'Go to home',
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
    dateInvalid: 'This is not a valid date. Use {{format}}.',
    dateFuture: 'This date is in the future.',
    dateOrder: 'This date is before the start date.',
    hoursPositive: 'Enter a number of hours greater than 0.',
    numberInvalid: 'Enter a number, e.g. {{example}}.',
    telephoneFormat: 'Use numbers only, with the area code, e.g. (02) 8123 4567.',
    yearInvalid: 'Use a 4-digit year, e.g. 2010.',
    yearFuture: 'This year is in the future.',
    yearOrder: 'This year is before the year you started.',
    abbreviation: 'Do not abbreviate. Write in full: {{list}}.',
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

export default en;

export type Messages = DeepStrings<typeof en>;
