/** The dialogs for saving and opening files, and why a file could not be opened. */
const dialogs = {
  file: {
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
    save_aboutTitle: 'What is a .govtrabaho file?',
    save_aboutBody:
      'It keeps your answers, photo and signature in one file. To continue on any phone or computer, move the file there, open GovTrabaho in a browser, and choose “Open .govtrabaho file”. Other apps, such as Word or Excel, cannot open it.',
    save_warning:
      'This file contains your personal information. Keep it safe and share it only with people you trust.',
    save_picker: 'Choose where to save',
    save_download: 'Download file',
    save_share: 'Share / Save to…',
    save_create: 'Create file',
    ready_title: 'Your file is ready',
    ready_lead:
      'Tap “Share / Save to…” and choose “Save to Files” to keep it, or send it to another app.',
    ready_leadDownload: 'Tap “Download file” to save it on this device.',
    ready_downloaded:
      'If your browser asks, tap Download. You will find the file in the Files app, under Downloads.',
    ready_refused: 'Sharing did not work. Use “Download file” instead.',
    ready_done: 'Done',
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
  },
};

export default dialogs;
