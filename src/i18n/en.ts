const en = {
  app: {
    name: 'OpenGovJobs',
    tagline: 'Free PDS and WES builder',
    skipToContent: 'Skip to main content',
  },
  strip: {
    text: 'Free and open-source · Your data stays on your device',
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
  },
  status: {
    savedDevice: 'Saved on this device',
    saving: 'Saving…',
    error: 'Could not save on this device',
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
    valuesTitle: 'Why OpenGovJobs',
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
      'Your work is saved automatically in this browser. To continue on another device, or to keep a safe copy, save a file (.ogj) and open it here anytime, like a document.',
  },
  wizard: {
    stepOf: 'Step {{current}} of {{total}}',
    back: 'Back',
    next: 'Save & continue',
    finish: 'Go to review',
    placeholder: 'This section is being built. Fields for this part of the form are coming soon.',
    previewTitle: 'Form preview',
    previewPlaceholder: 'A live preview of the official form will appear here.',
    noProfileTitle: 'Start a new PDS',
    noProfileBody: 'There is no PDS on this device yet.',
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
  personal: {
    surname: 'Surname',
    firstName: 'First name',
    middleName: 'Middle name',
    nameExtension: 'Name extension (JR., SR., III)',
    nameHint: 'Write your name in full, as on your birth certificate. Do not abbreviate.',
  },
  footer: {
    disclaimer:
      'OpenGovJobs is a free, independent, open-source project. It is not affiliated with or endorsed by the Civil Service Commission or any government agency. Always check which form version your target agency requires.',
    official: 'Official CSC forms',
    source: 'Source code',
    license: 'MIT License',
    design: 'Design based on the BetterGov.ph Kapwa design system',
  },
  privacy: {
    title: 'Privacy',
    lead: 'OpenGovJobs is built so that we never see your personal data.',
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
      'The site is hosted on Cloudflare, which protects it from attacks. To do this, Cloudflare processes visitors’ IP addresses in transit. OpenGovJobs does not receive or store them.',
    deleteTitle: 'Delete your data',
    deleteBody:
      'Remove every PDS and preference stored in this browser. Files you saved are not affected.',
    deleteButton: 'Delete all data on this device',
    deleteConfirm: 'Delete all PDS data on this device? This cannot be undone.',
    deleted: 'All data on this device was deleted.',
  },
  about: {
    title: 'About OpenGovJobs',
    body: 'OpenGovJobs is a free, open-source tool that helps Filipinos fill out the Personal Data Sheet (CS Form No. 212) and Work Experience Sheet needed for government jobs. It supports the Revised 2026, 2025 and 2017 forms.',
    contribute: 'Contributions are welcome on GitHub.',
  },
  notFound: {
    title: 'Page not found',
    body: 'The page you are looking for does not exist.',
    home: 'Go to home',
  },
};

export default en;

type DeepStrings<T> = { [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };
export type Messages = DeepStrings<typeof en>;
