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
import wes from './en/wes';
import review from './en/review';

const en = {
  app: {
    name: 'GovTrabaho',
    tagline: 'Making it easier to apply for government jobs',
    skipToContent: 'Skip to main content',
  },
  strip: {
    text: 'Free and open-source · Your data stays in your browser',
    disclaimer: 'Not affiliated with the Civil Service Commission',
  },
  nav: {
    home: 'Home',
    site: 'Site',
    builder: 'PDS & WES Builder',
    backHome: 'Back to home',
    help: 'Help',
    privacy: 'Privacy',
    about: 'About',
    menu: 'Menu',
    sections: 'Sections',
    export: 'Export',
  },
  file: {
    menu: 'File',
    new: 'New PDS',
    open: 'Open file…',
    saveToFile: 'Back up to a file…',
    saveShort: 'Back up',
    state_unsaved: 'No backup yet',
    state_unsaved_hint:
      'Your answers are saved on this device, only in this browser. Back them up to a .govtrabaho file so you do not lose them, or to move to another device.',
    state_saved: 'Backed up',
    state_saved_hint:
      'Backed up in {{name}}. You keep working here; changes are saved on this device automatically.',
    state_changed: 'Backup is old',
    state_changed_hint:
      'Your answers are saved on this device, but {{name}} does not have your latest changes. Back up again to include them.',
    export: 'Export…',
    recent: 'Recent in this browser',
    untitled: 'Untitled PDS',
    notSaved: 'No backup file yet',
    unsavedIn: 'Changed since {{name}}',
    savedIn: 'Backed up in {{name}}',
    busy: 'Working…',
    drop: 'Drop your .govtrabaho file to open it',
    cancel: 'Cancel',
    close: 'Close',
    save_title: 'Back up your PDS',
    save_lead: 'A backup you can open on any device.',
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
    inAppBrowser:
      'This app’s built-in browser may block downloads. Open its menu, choose “Open in browser”, and continue in Chrome or Safari. Your answers do not move with you, so do this before you start.',
    save_failed: 'Could not save the file. Try again or choose another location.',
    save_unsavable:
      'Could not save the file because some of your answers are too long. Shorten them and try again.',
    pass_title: 'This file is protected',
    pass_lead: 'Enter the passphrase for {{name}}.',
    pass_wrong: 'Wrong passphrase. Try again.',
    pass_open: 'Open',
    conflict_title: 'This browser has other changes',
    conflict_lead:
      'The copy of this PDS in this browser has changes that are not in {{name}}. What would you like to do?',
    conflict_browser: 'This browser: last changed {{date}}',
    conflict_file: 'File: last changed {{date}}',
    conflict_useFile: 'Use the file',
    conflict_useFileHint: 'Replace this browser’s copy with the file.',
    conflict_keepBrowser: 'Keep this browser’s version',
    conflict_keepBrowserHint: 'Ignore the file. Save a new file to back up this version.',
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
    'error_storage-failed':
      'This browser could not store the document. Its storage may be full or blocked. Close private browsing or free some space, then open the file again.',
    error_refresh: 'Refresh page',
    nudge_title: 'Back up your PDS',
    nudge_body:
      'Your answers are saved on this device, only in this browser. A backup file keeps them safe if the browser’s data is cleared, and opens on other devices.',
    nudge_action: 'Back up to a file',
    nudge_dismiss: 'Dismiss',
  },
  storage: {
    title: 'Your documents could not be read',
    body: 'This browser is blocking storage or has a problem with it. Nothing was deleted. Leave private browsing or allow site data for this page, then try again.',
    retry: 'Try again',
  },
  tabs: {
    changed_title: 'This document was also changed in another tab',
    changed_body:
      'To protect both versions, your latest changes here are not saved yet. Choose what to do with them.',
    deleted_title: 'This document was removed in another tab',
    deleted_body:
      'It is no longer stored in this browser. You can still keep what is on this page.',
    keep: 'Keep mine as a separate document',
    load: 'Use the other tab’s version',
  },
  status: {
    savedBrowser: 'Saved on this device',
    saving: 'Saving…',
    error: 'Could not save on this device',
    notStarted: 'Not started',
    unsavedFile: 'No backup file yet',
    errorShort: 'Not saving',
    errorHint:
      'Your changes could not be saved on this device. Back up to a .govtrabaho file now so you do not lose them.',
  },
  settings: {
    menu: 'Settings',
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
    menu: 'Version',
    newTitle: 'Which form version do you need?',
    newLead: 'Follow the job posting or your agency. You can switch later and keep your answers.',
    hint_2026: 'The newest form. Choose this unless your agency asks for another.',
    hint_2025: 'Accepted only during the transition to Revised 2026.',
    hint_2017: 'Replaced, but some agencies still ask for it.',
  },
  landing: {
    title: 'Apply for government jobs with less hassle',
    lead: 'Free tools for Filipino applicants. Start with the Personal Data Sheet: fill it out once, keep it, and update it for every application. No sign-up, and your data stays in your browser.',
    openBuilder: 'Open PDS Builder',
    continueNamed: 'Continue: {{name}}',
    featuresTitle: 'PDS & WES Builder',
    featuresLead:
      'Make your Personal Data Sheet and Work Experience Sheet hassle-free, and export them as PDF, Excel or Word.',
    easy: 'Easy to fill up',
    easyBody:
      'No Excel needed. Answer simple questions on your phone or computer, and GovTrabaho fills in the form for you.',
    free: 'Free, always',
    freeBody: 'No payment, no sign-up, no ads. Open source under the MIT license.',
    private: 'Private by design',
    privateBody: 'No account, no database. Your PDS never leaves your browser.',
    howTitle: 'How it works',
    how1: 'Start or open a document',
    how1Body:
      'Open the PDS Builder and start a blank PDS in the version you need, or open a .govtrabaho file you saved before.',
    how2: 'Fill it out at your own pace',
    how2Body:
      'Go through the sections in any order. Your work is saved in this browser automatically.',
    how3: 'Keep a copy',
    how3Body:
      'Your work is saved in this browser as you type. Press Back up to save a .govtrabaho file as a backup, or to continue on another device.',
    helpTitle: 'Help',
    helpLead: 'Answers to the questions people ask most.',
    moreHelp: 'See all help topics',
    privacyTitle: 'Your data stays with you',
    privacyBody:
      'GovTrabaho has no accounts and no database. What you type stays in your browser and in files you choose to save. We count visits with cookieless analytics, which never sees what you type.',
    privacyLink: 'Read the privacy statement',
    aboutTitle: 'About GovTrabaho',
    aboutBody:
      'GovTrabaho is a free, open-source project that makes it easier for Filipinos to apply for jobs in government. It is independent and is not affiliated with or endorsed by the Civil Service Commission or any government agency.',
    aboutLink: 'Learn more about GovTrabaho',
  },
  wizard: {
    stepOf: 'Step {{current}} of {{total}}',
    partOf: 'Part {{current}} of {{total}}: {{group}}',
    percentComplete: '{{percent}}% complete',
    groupProgress: '{{group}}: {{percent}}% complete',
    back: 'Back',
    next: 'Save & continue',
    finish: 'Go to review',
    attachment: 'Attachment',
    previewTitle: 'Form preview',
  },
  doc: {
    title: 'Document name',
    rename: 'Rename',
    menus: 'Document menus',
    allDocuments: 'All documents',
    makeCopy: 'Make a copy',
    copyOf: '{{name}} (copy)',
    erase: 'Finish and erase from this computer',
    eraseConfirm:
      'Remove this document, with its photo and signature, from this browser? Files you downloaded stay in the Downloads folder. On a shared computer, delete them there too.',
    eraseConfirmUnsaved:
      'Your latest changes are not in a .govtrabaho file. If you continue, they are lost. Remove this document, with its photo and signature, from this browser?',
    notFoundTitle: 'Document not found',
    notFoundBody:
      'This document is not in this browser. It may have been removed, or it was made in another browser. Open its .govtrabaho file to continue.',
  },
  docs: {
    home: 'GovTrabaho home',
    toolName: 'PDS & WES Builder',
    search: 'Search documents',
    clearSearch: 'Clear search',
    newPds: 'New PDS',
    openFile: 'Open .govtrabaho file',
    recent: 'Recent documents',
    results: 'Results for “{{query}}”',
    sortName: 'Name',
    sortUpdated: 'Last modified',
    viewList: 'List view',
    viewGrid: 'Grid view',
    empty: 'No documents in this browser yet',
    emptyBody:
      'Start a blank PDS above, or open a .govtrabaho file. Documents are kept in this browser only.',
    noResults: 'No documents match your search',
    unreadableTitle: 'Some documents could not be opened',
    unreadableBody:
      'They may have been made by a newer version of GovTrabaho. Refresh the page first. If they still do not open, download their data before you remove them.',
    unreadableItem: 'Document last changed {{date}}',
    unreadableDownload: 'Download its data',
    unreadableRemoveConfirm: 'Remove this document from this browser? This cannot be undone.',
    storageNote:
      'Documents are kept in this browser only. Save a .govtrabaho file to keep a copy or continue on another device.',
    actionsFor: 'More actions for {{name}}',
    open: 'Open',
    rename: 'Rename',
    download: 'Back up to a file…',
    remove: 'Remove from this browser',
    removeConfirm:
      'Remove “{{name}}” from this browser? Saved .govtrabaho files are not affected. This cannot be undone.',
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
    undo: 'Undo',
    undoRemove: 'Undo: put {{title}} back',
    restored: '{{title}} is back.',
    moved: '{{title}} moved to position {{position}}.',
    sorted: 'List sorted.',
  },
  form: {
    openCalendar: 'Open calendar',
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
    paperSize: 'Paper size',
    customPaper: 'Custom ({{widthMm}} × {{heightMm}} mm)',
    print: 'Print',
    export: 'Export',
    exportPdsPdf: 'PDS - PDF document (.pdf)',
    exportWesPdf: 'WES - PDF document (.pdf)',
    exportBoth: 'PDS and WES - PDF document (.pdf)',
    exportExcel: 'PDS - Official Excel workbook (.xlsx)',
    exportWord: 'WES - Word document (.docx)',
    toSubmit: 'For submission',
    documents: 'Form to show',
    docPds: 'PDS',
    docWes: 'Work Experience Sheet',
    exportFile: 'Backup file (.govtrabaho)',
    exporting: 'Exporting…',
    exportFailed: 'The file could not be created. Please try again.',
    incomplete: '{{count}} of {{total}} parts are not filled in yet',
    incompleteShow: 'Show',
    incompleteHide: 'Hide',
    incompleteHint: 'You can still print or export. Go to a part to finish it:',
    confirmTitle: 'Some parts are not filled in yet',
    confirmLead: 'These parts still have empty items. Their spaces on the form will be left blank.',
    printAnyway: 'Print anyway',
    exportAnyway: 'Export anyway',
    goBack: 'Go back',
    loading: 'Loading the form…',
    failed: 'The form preview could not be loaded. Check your connection and refresh the page.',
    clipped:
      'At actual size this page does not fit on the selected paper. Choose “fit to page” to print it whole.',
    childrenOverflow:
      'You listed {{count}} children. Page 1 holds {{rows}}; the rest are on a continuation sheet (C5) after page 4.',
    educationOverflow:
      '{{level}}: {{count}} schools. Page 1 holds one; the others are on a continuation sheet (C6) after page 4.',
    eligibilityOverflow:
      'You listed {{count}} eligibilities. Page 2 holds {{rows}}; the rest are on a continuation sheet (C7) after page 4.',
    workOverflow:
      'You listed {{count}} jobs. Page 2 holds {{rows}}; the rest are on a continuation sheet (C8) after page 4.',
    voluntaryOverflow:
      'You listed {{count}} voluntary work entries. Page 3 holds {{rows}}; the rest are on a continuation sheet (C9) after page 4.',
    learningOverflow:
      'You listed {{count}} trainings. Page 3 holds {{rows}}; the rest are on a continuation sheet (C10) after page 4.',
    signByHand:
      'The 2017 form asks for a handwritten signature: after printing, sign pages 1, 2 and 3. Your e-signature is only on page 4.',
    unprintable:
      'These characters cannot be printed on the form and show as “?”: {{characters}}. Please replace them in your answers.',
    answerAttached:
      '{{item}}: this answer is too long for its space, even in small print. The form shows the start of it, and an attached sheet after the form has all of it (no. {{n}}).',
    otherOverflow:
      '{{list}}: {{count}} items. Page 3 holds {{rows}}; the rest are on a continuation sheet (C11) after page 4.',
  },
  footer: {
    disclaimer:
      'GovTrabaho is a free, independent, open-source project. It is not affiliated with or endorsed by the Civil Service Commission or any government agency. Always check which form version your target agency requires.',
    official: 'Official CSC forms',
    source: 'Source code',
    license: 'MIT License',
    thirdParty: 'Third-party licenses',
    design: 'Design based on the BetterGov.ph Kapwa design system',
  },
  report: {
    title: 'Report a problem',
    lead: 'This opens a public report on GitHub, where you need an account. Only the details below are filled in. Nothing from your PDS is included. Please do not add personal details.',
    open: 'Continue on GitHub',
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
  help: {
    title: 'Help',
    lead: 'Answers to common questions about GovTrabaho and the PDS & WES Builder.',
    groups: {
      start: 'Getting started',
      filling: 'Filling out your PDS',
      saving: 'Saving and files',
      privacy: 'Privacy',
      other: 'Other questions',
    },
    faq: {
      whatPds: {
        q: 'What is the PDS?',
        a: 'The Personal Data Sheet (CS Form No. 212) is the form the Civil Service Commission requires from everyone applying for a government job. It covers your personal information, family, education, eligibility, work experience, trainings and references.',
      },
      account: {
        q: 'Do I need an account?',
        a: 'No. There is no sign-up and no login. Open the PDS & WES Builder and start.',
      },
      free: {
        q: 'Is GovTrabaho free?',
        a: 'Yes, completely. There are no fees, no ads and no watermarks. The code is open source under the MIT license.',
      },
      phone: {
        q: 'Can I use it on my phone?',
        a: 'Yes. GovTrabaho works on phones, tablets and computers. To see the form as it will print, and to print or export it, press Export at the top.',
      },
      version: {
        q: 'Which version should I use?',
        a: 'Revised 2026 is the current form (CSC MC No. 05, s. 2026). Some agencies still ask for an older version. Always follow the job posting.',
      },
      order: {
        q: 'Do I have to fill out the sections in order?',
        a: 'No. Open the list of sections and go to any part. Each part shows how much of it is done.',
      },
      na: {
        q: 'What if a question does not apply to me?',
        a: 'Mark it as not applicable where the form allows it. GovTrabaho prints “N/A” in its place, as the form’s instructions ask.',
      },
      switchVersion: {
        q: 'What happens to my answers if I switch versions?',
        a: 'Nothing is lost. Each version shows the fields it uses. Answers to fields a version does not have are kept and come back when you switch again. Switch it in Review and export, or from the menu (☰) at the top of the editor, under Version.',
      },
      wes: {
        q: 'What is the Work Experience Sheet?',
        a: 'An attachment to the PDS that describes your duties and accomplishments in the jobs relevant to the position. GovTrabaho takes the dates, positions and agencies from your Work experience, so you only add the details. Open it from Export in the editor, or from the Review step.',
      },
      overflow: {
        q: 'What if my entries do not fit on the form?',
        a: 'They are printed on continuation sheets after page 4, named as the form’s guide names them (C5 to C11). You do not have to do anything: they are added to the preview, print, PDF and Excel file on their own.',
      },
      formats: {
        q: 'Which file should I submit?',
        a: 'Check with your agency first. The Revised 2026 PDS has to be accomplished in MS Excel format, so export it as the official Excel workbook. A PDF is good for printing and for checking the layout. The Work Experience Sheet can be exported as PDF or Word.',
      },
      photo: {
        q: 'What photo should I use?',
        a: 'A recent passport-size ID photo, as the form asks. Take one with your camera or upload one, then crop it to the passport-size shape.',
      },
      saving: {
        q: 'Where is my work saved?',
        a: 'In this browser only, and in any .govtrabaho file you save. Nothing is uploaded. The PDS & WES Builder lists every document kept in this browser.',
      },
      device: {
        q: 'How do I continue on another device?',
        a: 'Save a .govtrabaho file (Back up, at the top of the editor), move it to the other device (for example through Drive, Messenger, or a USB drive), then open it in the PDS & WES Builder or drag it onto the page.',
      },
      saveAs: {
        q: 'Is the .govtrabaho file the one I am working on?',
        a: 'No. You work on the copy in this browser, which saves itself as you type. A .govtrabaho file is a backup: each save writes a new file with everything up to that moment. The header shows No backup yet, Backed up (the last file has everything) or Backup is old (back up again to include your latest changes).',
      },
      conflict: {
        q: 'Why am I asked which version to keep when I open a file?',
        a: 'This browser has newer changes than the file you opened. Use the file, keep this browser’s version, or open the file as a separate copy to keep both.',
      },
      multiple: {
        q: 'Can I keep more than one PDS?',
        a: 'Yes. The PDS & WES Builder lists every document in this browser. Use Make a copy to adjust a PDS for a different application.',
      },
      remove: {
        q: 'How do I delete a PDS?',
        a: 'In the PDS & WES Builder, open the document’s menu (⋮) and choose Remove from this browser. To delete everything at once, use the button on the privacy statement page. Files you saved are not affected.',
      },
      clear: {
        q: 'What happens if I clear my browser data?',
        a: 'Documents kept in the browser are deleted with it. Save a .govtrabaho file to keep a copy that does not depend on the browser.',
      },
      passphrase: {
        q: 'What if I forget my file’s passphrase?',
        a: 'A protected file cannot be opened without its passphrase, and there is no way to reset it. Keep it somewhere safe.',
      },
      see: {
        q: 'Can GovTrabaho see what I type?',
        a: 'No. There is no server that receives your data. Everything stays in your browser and in files you choose to save.',
      },
      analytics: {
        q: 'Do you track me?',
        a: 'We count visits with Cloudflare Web Analytics, which uses no cookies and does not identify you. It is turned off when your browser sends Do Not Track or Global Privacy Control.',
      },
      official: {
        q: 'Is GovTrabaho official?',
        a: 'No. It is an independent project, not affiliated with or endorsed by the Civil Service Commission or any government agency. Always check what the job posting asks for.',
      },
      problem: {
        q: 'Something is not working. What should I do?',
        a: 'Refresh the page first. Your work is kept in this browser. If the problem stays, use Report a problem at the end of this page.',
      },
    },
  },
  about: {
    title: 'About GovTrabaho',
    lead: 'GovTrabaho is a free, open-source project that makes it easier for Filipinos to apply for jobs in government.',
    whyTitle: 'Why GovTrabaho',
    whyBody:
      'Applying to a government agency means filling out the same long forms again and again, often by hand or in spreadsheets that are hard to use on a phone. GovTrabaho turns them into guided, mobile-friendly tools, keeps your answers so you can reuse them, and never asks you to give your personal data to anyone.',
    todayTitle: 'What it does today',
    todayBody:
      'The PDS & WES Builder guides you through every part of the Personal Data Sheet (CS Form No. 212) in the Revised 2026, 2025 and 2017 versions, with a live preview of the official layout, ID photo and e-signature, the Work Experience Sheet, continuation sheets, export to PDF, Excel and Word, automatic saving in your browser, and .govtrabaho save files you can open anywhere.',
    privacyTitle: 'Private by design',
    privacyBody:
      'GovTrabaho has no accounts and no database. What you type stays in your browser and in files you choose to save.',
    openTitle: 'Free and open source',
    openBody:
      'GovTrabaho is free to use, with no fees, ads or watermarks. Its source code is public under the MIT license, so anyone can check how it works, use it, or improve it.',
    sourceLink: 'Source code on GitHub',
    contributeTitle: 'Contribute',
    contributeBody:
      'Everyone is welcome to help: report a problem, suggest an improvement, improve the Filipino translation, or send code. Code contributions follow the contributing guide.',
    issuesLink: 'Report a problem or suggest an idea',
    contributingLink: 'Read the contributing guide',
    securityTitle: 'Report a security issue',
    securityBody:
      'If you find a security or privacy problem, please report it privately instead of opening a public issue.',
    securityLink: 'How to report a security issue',
    builtTitle: 'How it is built',
    builtBody:
      'GovTrabaho is a web app that runs entirely in your browser, built with React and TypeScript. Its design is based on the Kapwa design system by BetterGov.ph. It is hosted on Cloudflare.',
    designLink: 'Kapwa design system',
    makerTitle: 'Who makes GovTrabaho',
    makerBody:
      'GovTrabaho is created and maintained by Cyrus Ivan H. Cruz, with help from contributors.',
    independentTitle: 'Independent project',
    independentBody:
      'GovTrabaho is not affiliated with or endorsed by the Civil Service Commission or any government agency. The official forms are published by the CSC.',
    officialLink: 'Official CSC forms',
  },
  crash: {
    title: 'This page could not be shown',
    body: 'GovTrabaho may have been updated, or the connection was lost. Your documents are still in this browser. Reload the page to continue.',
    reload: 'Reload the page',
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
  wes: wes.wes,
  review: review.review,
  issues: {
    dateInvalid: 'This is not a valid date. Use {{format}}.',
    dateFuture: 'This date is in the future.',
    dateOrder: 'This date is before the start date.',
    dateTooOld: 'Check the year: this date is before 1900.',
    hoursPositive: 'Enter a number of hours greater than 0.',
    numberInvalid: 'Enter a number, e.g. {{example}}.',
    telephoneFormat:
      'Use numbers with the area code, e.g. (02) 8123 4567 or (02) 8123 4567 loc. 123.',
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
    ...wes.issues,
  },
};

export default en;

export type Messages = DeepStrings<typeof en>;
