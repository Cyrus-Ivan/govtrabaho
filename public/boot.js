// Runs before the first draw (inline scripts are not allowed by the security policy). The page comes
// ready-made in one language: this hides the text when the app is about to show something else.
// Keep it in step with src/lib/prefs.ts.
(function () {
  var root = document.documentElement;
  var prefs = {};
  try {
    prefs = JSON.parse(localStorage.getItem('govtrabaho:prefs:v1')) || {};
  } catch (e) {
    // Storage is blocked or damaged: the defaults apply.
  }
  var page = root.dataset.page;
  var here = location.pathname.replace(/(.)\/$/, '$1');
  var wrongLanguage = prefs.language === 'fil' && root.lang !== 'fil';
  if (page && (page !== here || wrongLanguage)) root.classList.add('app-loading');
})();
