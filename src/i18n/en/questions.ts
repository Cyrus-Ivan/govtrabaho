/**
 * Items 34–40: the official wording (from the CS Form No. 212 workbooks), plain-language help,
 * and follow-up fields, plus its messages under `issues`.
 */
const questions = {
  questions: {
    intro:
      'Answer every question with Yes or No. These answers are part of your sworn declaration, so answer truthfully. If you answer Yes, give the details the form asks for.',
    title_34: 'Relatives in the office',
    title_35: 'Administrative and criminal cases',
    title_36: 'Conviction',
    title_37: 'Separation from service',
    title_38: 'Elections',
    title_39: 'Immigrant or permanent resident',
    title_40: 'Indigenous peoples, persons with disability and solo parents',
    stem_34:
      'Are you related by consanguinity or affinity to the appointing or recommending authority, or to the chief of bureau or office or to the person who has immediate supervision over you in the Office, Bureau or Department where you will be appointed,',
    stem_34Help:
      'Consanguinity means related by blood. Affinity means related by marriage (your spouse’s relatives).',
    stem_40_2026:
      'Pursuant to: (a) Indigenous People’s Act (RA 8371); (b) Magna Carta for Disabled Persons (RA 7277, as amended); and (c) Expanded Solo Parents Welfare Act (RA 11861), please answer the following items:',
    stem_40_2017:
      'Pursuant to: (a) Indigenous People’s Act (RA 8371); (b) Magna Carta for Disabled Persons (RA 7277); and (c) Solo Parents Welfare Act of 2000 (RA 8972), please answer the following items:',
    q34a: 'within the third degree?',
    q34aHelp:
      'Up to the third degree: parents and children; grandparents, grandchildren, brothers and sisters; great-grandparents, great-grandchildren, uncles, aunts, nephews and nieces. The same relatives of your spouse count too.',
    q34b: 'within the fourth degree (for Local Government Unit - Career Employees)?',
    q34bHelp:
      'Fourth degree adds first cousins (yours or your spouse’s). This part is for career positions in a local government unit (LGU).',
    q34Details: 'If YES, give details',
    q34DetailsHint:
      'Name the relative, how you are related, and their position. One answer covers both a and b.',
    q35a: 'Have you ever been found guilty of any administrative offense?',
    q35aHelp:
      'An administrative offense is a breach of civil service or office rules decided by an agency or the CSC, such as neglect of duty or dishonesty. It is different from a criminal case in court.',
    q35b: 'Have you been criminally charged before any court?',
    q35bHelp:
      'Charged means a criminal case was filed against you in court, whatever its result or status.',
    dateFiled: 'Date filed',
    caseStatus: 'Status of case/s',
    caseStatusHint: 'For example: pending, dismissed, acquitted, or convicted.',
    q36: 'Have you ever been convicted of any crime or violation of any law, decree, ordinance or regulation by any court or tribunal?',
    q36Help: 'Convicted means a court or tribunal found you guilty.',
    q37: 'Have you ever been separated from the service in any of the following modes: resignation, retirement, dropped from the rolls, dismissal, termination, end of term, finished contract or phased out (abolition) in the public or private sector?',
    q37Help:
      'This covers leaving any job, in government or private, for any of these reasons, even resigning or finishing a contract. Give the employer, how you left, and when.',
    q38a: 'Have you ever been a candidate in a national or local election held within the last year (except Barangay election)?',
    q38aHelp: 'Barangay elections do not count.',
    q38b: 'Have you resigned from the government service during the three (3)-month period before the last election to promote/actively campaign for a national or local candidate?',
    q38bHelp:
      'Only if you left a government post in the three months before the last election to campaign for a candidate.',
    q39: 'Have you acquired the status of an immigrant or permanent resident of another country?',
    q39Help:
      'For example, if you hold a US green card or are a permanent resident of Canada or another country.',
    country: 'If YES, give details (country)',
    countryChoose: 'Choose a country',
    q40a: 'Are you a member of any indigenous group?',
    q40aHelp: 'Indigenous cultural communities or indigenous peoples (ICCs/IPs).',
    indigenousGroup: 'If YES, please specify',
    indigenousGroupHint: 'The name of your indigenous group.',
    q40b: 'Are you a person with disability?',
    q40bHelp: 'If you have a PWD ID, give its number.',
    q40c: 'Are you a solo parent?',
    q40cHelp: 'If you have a Solo Parent ID, give its number.',
    idNumber: 'If YES, please specify ID No.',
    details: 'If YES, give details',
    detailsHint: 'The form has one short line for this, so keep it brief.',
  },
  issues: {
    questionDetails: 'You answered Yes. Give the details.',
    questionCountry: 'You answered Yes. Choose the country.',
    questionIndigenousGroup: 'You answered Yes. Write the name of your indigenous group.',
    questionIdNumber: 'You answered Yes. Give the ID number.',
    caseDateFiled: 'Give the date the case was filed.',
    caseStatus: 'Give the status of the case.',
  },
};

export default questions;
