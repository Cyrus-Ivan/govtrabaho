import type { DeepStrings } from '../types';
import type en from '../en/family';

const family: DeepStrings<typeof en> = {
  family: {
    nameOrderHint:
      'Isulat nang buo ang pangalan: apelyido, pangalan, name extension (kung mayroon), gitnang pangalan.',
    spouseTitle: 'Asawa',
    spouseNa: 'Hindi angkop: wala akong asawa',
    singleTip:
      'Pinili mo ang Walang asawa sa Personal na impormasyon. Kung wala kang asawa, i-tsek ang “Hindi angkop”.',
    marriedNaWarning:
      'Pinili mo ang May asawa sa Personal na impormasyon, pero minarkahan mong hindi angkop ang asawa. Pakisuri.',
    occupation: 'Trabaho',
    employer: 'Employer/Pangalan ng negosyo',
    businessAddress: 'Address ng negosyo',
    telephone: 'Telepono',
    childrenTitle: 'Mga anak',
    childrenHint: 'Ilista ang lahat ng iyong anak, buong pangalan (pangalan at apelyido).',
    childrenNa: 'Hindi angkop: wala akong anak',
    child: 'Anak {{n}}',
    childName: 'Buong pangalan',
    addChild: 'Magdagdag ng anak',
    noChildrenYet: 'Wala pang naidagdag na anak.',
    sortChildren: 'Ayusin ayon sa petsa ng kapanganakan',
    childrenOverflow:
      'May puwang ang pahina 1 ng form para sa {{rows}} anak. Ang iba ay ilalagay sa karagdagang sheet (C5).',
    fatherTitle: 'Ama',
    motherTitle: 'Pangalan ng ina noong dalaga',
    motherHint: 'Ang kanyang pangalan bago ikasal, noong dalaga pa siya.',
  },
  issues: {
    childOlder: 'Suriin ang taon: hindi mas bata sa iyo ang anak na ito.',
    childName: 'Isulat ang buong pangalan ng anak (pangalan at apelyido).',
  },
};

export default family;
