import i18n from './index';
import dialogs from './en/dialogs';

/**
 * Import this for its effect where the text of the file dialogs is shown. Like `./form`, it adds
 * English text that other pages do not download. Filipino comes whole, in `./fil`.
 */
i18n.addResourceBundle('en', 'translation', dialogs, true, true);
