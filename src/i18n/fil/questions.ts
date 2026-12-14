import type { DeepStrings } from '../types';
import type en from '../en/questions';

const questions: DeepStrings<typeof en> = {
  questions: {
    intro:
      'Sagutin ng Oo o Hindi ang bawat tanong. Bahagi ng iyong sinumpaang pahayag ang mga sagot na ito, kaya sumagot nang totoo. Kung Oo ang sagot mo, ibigay ang detalyeng hinihingi ng form.',
    title_34: 'Mga kamag-anak sa opisina',
    title_35: 'Mga kasong administratibo at kriminal',
    title_36: 'Paghatol ng pagkakasala',
    title_37: 'Paghiwalay sa serbisyo',
    title_38: 'Mga halalan',
    title_39: 'Imigrante o permanenteng residente',
    title_40: 'Mga katutubo, may kapansanan at solo parent',
    stem_34:
      'Ikaw ba ay kamag-anak sa dugo (consanguinity) o sa kasal (affinity) ng nagtatalaga o nagrerekomendang awtoridad, o ng hepe ng kawanihan o opisina, o ng taong direktang nangangasiwa sa iyo sa Opisina, Kawanihan o Departamento kung saan ka itatalaga,',
    stem_34Help:
      'Ang consanguinity ay pagkakamag-anak sa dugo. Ang affinity ay pagkakamag-anak dahil sa kasal (mga kamag-anak ng iyong asawa).',
    stem_40_2026:
      'Alinsunod sa: (a) Indigenous People’s Act (RA 8371); (b) Magna Carta for Disabled Persons (RA 7277, as amended); at (c) Expanded Solo Parents Welfare Act (RA 11861), pakisagot ang mga sumusunod:',
    stem_40_2017:
      'Alinsunod sa: (a) Indigenous People’s Act (RA 8371); (b) Magna Carta for Disabled Persons (RA 7277); at (c) Solo Parents Welfare Act of 2000 (RA 8972), pakisagot ang mga sumusunod:',
    q34a: 'hanggang ikatlong antas (third degree)?',
    q34aHelp:
      'Hanggang ikatlong antas: magulang at anak; lolo’t lola, apo, at mga kapatid; lolo’t lola sa tuhod, apo sa tuhod, tiyo, tiya, pamangkin. Kasama rin ang ganitong mga kamag-anak ng iyong asawa.',
    q34b: 'hanggang ikaapat na antas (fourth degree) (para sa Career Employees ng Local Government Unit)?',
    q34bHelp:
      'Dagdag sa ikaapat na antas ang mga pinsang buo (sa iyo o sa iyong asawa). Para ito sa mga career na posisyon sa local government unit (LGU).',
    q34Details: 'Kung OO, ibigay ang detalye',
    q34DetailsHint:
      'Pangalan ng kamag-anak, paano kayo magkamag-anak, at ang kanyang posisyon. Iisang sagot para sa a at b.',
    q35a: 'Napatunayan ka na bang nagkasala sa anumang kasong administratibo?',
    q35aHelp:
      'Ang kasong administratibo ay paglabag sa mga patakaran ng civil service o ng opisina na pinagpasyahan ng ahensya o ng CSC, gaya ng pagpapabaya sa tungkulin o hindi pagiging tapat. Iba ito sa kasong kriminal sa korte.',
    q35b: 'Nasampahan ka na ba ng kasong kriminal sa anumang korte?',
    q35bHelp:
      'Ibig sabihin, may kasong kriminal na isinampa laban sa iyo sa korte, anuman ang kinalabasan o katayuan nito.',
    dateFiled: 'Petsa ng pagsampa',
    caseStatus: 'Katayuan ng kaso',
    caseStatusHint: 'Halimbawa: nakabinbin, ibinasura, napawalang-sala, o nahatulan.',
    q36: 'Nahatulan ka na ba ng anumang korte o tribunal sa anumang krimen o paglabag sa anumang batas, dekreto, ordinansa o regulasyon?',
    q36Help: 'Ibig sabihin, napatunayan ng korte o tribunal na nagkasala ka.',
    q37: 'Nahiwalay ka na ba sa serbisyo sa alinman sa mga sumusunod na paraan: pagbibitiw, pagreretiro, pagtanggal sa listahan (dropped from the rolls), pagsibak, pagwawakas ng trabaho, pagtatapos ng termino, pagtatapos ng kontrata, o pag-alis ng posisyon (abolition) sa pampubliko o pribadong sektor?',
    q37Help:
      'Saklaw nito ang pag-alis sa anumang trabaho, sa gobyerno man o pribado, dahil sa alinman sa mga ito, kahit pagbibitiw o pagtatapos ng kontrata. Ibigay ang employer, paano ka umalis, at kailan.',
    q38a: 'Naging kandidato ka na ba sa pambansa o lokal na halalan na ginanap sa nakaraang isang taon (maliban sa halalan sa Barangay)?',
    q38aHelp: 'Hindi kasama ang halalan sa barangay.',
    q38b: 'Nagbitiw ka ba sa serbisyo sa gobyerno sa loob ng tatlong (3) buwan bago ang huling halalan para itaguyod o aktibong ikampanya ang isang pambansa o lokal na kandidato?',
    q38bHelp:
      'Kung umalis ka lang sa posisyon sa gobyerno sa loob ng tatlong buwan bago ang huling halalan para mangampanya para sa isang kandidato.',
    q39: 'Nagkaroon ka na ba ng katayuan bilang imigrante o permanenteng residente ng ibang bansa?',
    q39Help:
      'Halimbawa, kung may US green card ka o permanenteng residente ka ng Canada o ibang bansa.',
    country: 'Kung OO, ibigay ang detalye (bansa)',
    countryChoose: 'Pumili ng bansa',
    q40a: 'Kasapi ka ba ng anumang katutubong grupo?',
    q40aHelp: 'Mga katutubong pamayanang kultural o katutubong mamamayan (ICCs/IPs).',
    indigenousGroup: 'Kung OO, pakitukoy',
    indigenousGroupHint: 'Ang pangalan ng iyong katutubong grupo.',
    q40b: 'Ikaw ba ay taong may kapansanan (PWD)?',
    q40bHelp: 'Kung may PWD ID ka, ibigay ang numero nito.',
    q40c: 'Ikaw ba ay solo parent?',
    q40cHelp: 'Kung may Solo Parent ID ka, ibigay ang numero nito.',
    idNumber: 'Kung OO, pakitukoy ang ID No.',
    details: 'Kung OO, ibigay ang detalye',
    detailsHint: 'Isang maikling linya lang ang puwang nito sa form, kaya paikliin.',
  },
  issues: {
    questionDetails: 'Oo ang sagot mo. Ibigay ang detalye.',
    questionCountry: 'Oo ang sagot mo. Pumili ng bansa.',
    questionIndigenousGroup: 'Oo ang sagot mo. Isulat ang pangalan ng iyong katutubong grupo.',
    questionIdNumber: 'Oo ang sagot mo. Ibigay ang numero ng ID.',
    caseDateFiled: 'Ibigay ang petsa ng pagsampa ng kaso.',
    caseStatus: 'Ibigay ang katayuan ng kaso.',
  },
};

export default questions;
