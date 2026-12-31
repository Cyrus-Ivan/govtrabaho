/** The pages search engines see, with the description shown in search results and shared links. */
export const PAGES = [
  {
    path: '/',
    en: 'Fill out your Personal Data Sheet (CS Form No. 212, Revised 2026, 2025 or 2017) and Work Experience Sheet, then export them as Excel, PDF or Word. Free, no sign-up. Not affiliated with the Civil Service Commission.',
    fil: 'Sagutan ang iyong Personal Data Sheet (CS Form No. 212, Revised 2026, 2025 o 2017) at Work Experience Sheet, saka i-export bilang Excel, PDF o Word. Libre, walang sign-up. Hindi kaugnay ng Civil Service Commission.',
  },
  {
    path: '/help',
    en: 'Answers about filling out the PDS and Work Experience Sheet: which version to use, what to do when entries do not fit, which file to submit, and how to keep a backup.',
    fil: 'Mga sagot tungkol sa pagsagot ng PDS at Work Experience Sheet: aling bersyon ang gagamitin, ano ang gagawin kapag hindi kasya, aling file ang isusumite, at paano mag-backup.',
  },
  {
    path: '/about',
    en: 'GovTrabaho is a free, independent, open-source project that makes it easier for Filipinos to apply for government jobs. Not affiliated with the Civil Service Commission.',
    fil: 'Ang GovTrabaho ay libre, independyente at open-source na proyekto na nagpapadali sa mga Pilipino na mag-apply sa trabaho sa gobyerno. Hindi kaugnay ng Civil Service Commission.',
  },
  {
    path: '/privacy',
    en: 'What GovTrabaho keeps and where: your PDS stays in your browser and in files you save. There is no account and no database.',
    fil: 'Ano ang itinatabi ng GovTrabaho at saan: nasa browser mo at sa mga file na ise-save mo lang ang iyong PDS. Walang account at walang database.',
  },
] as const;

/** The tools have nothing to show before they run, so they get a description only. */
export const TOOLS = [
  {
    path: '/pds',
    en: 'Start or continue a Personal Data Sheet (CS Form No. 212) and Work Experience Sheet. Your documents are kept in this browser only.',
  },
  {
    path: '/compare',
    en: 'See .govtrabaho files of the Personal Data Sheet (CS Form No. 212) side by side, such as versions of your own PDS. The files are read on your device only, never uploaded.',
  },
] as const;
