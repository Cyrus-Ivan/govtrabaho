import i18n from './index';
import form from './en/form';

/**
 * Import this for its effect where the form's sections are shown (the editor). It adds their English
 * text, which other pages do not download. Filipino comes whole, in `./fil`.
 */
i18n.addResourceBundle('en', 'translation', form, true, true);
