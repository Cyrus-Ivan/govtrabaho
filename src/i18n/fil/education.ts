import type { DeepStrings } from '../types';
import type en from '../en/education';

const education: DeepStrings<typeof en> = {
  education: {
    intro:
      'Isulat nang buo ang pangalan ng paaralan at kurso. Huwag paikliin. Kailangan ang elementarya at sekundarya; iwanang blangko ang ibang antas kung hindi angkop (N/A ang ipi-print).',
    level_elementary: 'Elementarya',
    level_secondary: 'Sekundarya',
    level_vocational: 'Bokasyonal / trade course',
    level_college: 'Kolehiyo',
    level_graduate: 'Graduate studies',
    optionalLevelHint: 'Iwanang blangko kung hindi ito angkop sa iyo.',
    schoolN: 'Paaralan {{n}}',
    add: 'Magdagdag ng {{level}}',
    addAnother: 'Magdagdag ng isa pang paaralan sa {{level}}',
    emptyRequired: 'Idagdag ang paaralang pinasukan mo.',
    emptyOptional: 'Walang naidagdag. N/A ang ipi-print.',
    overflow:
      'Isang hanay lang bawat antas ang nasa form. Ang ibang paaralan sa antas na ito ay ipi-print sa karagdagang sheet (C6).',
    school: 'Pangalan ng paaralan',
    schoolHint: 'Buong pangalan, hal. Rizal Elementary School, hindi RES.',
    degree: 'Basic education, digri o kurso',
    degreeHint_elementary: 'Kung nagtapos, isulat ang PRIMARY EDUCATION.',
    degreeHint_secondary:
      'HIGH SCHOOL (lumang kurikulum), o JUNIOR HIGH SCHOOL o SENIOR HIGH SCHOOL (K to 12).',
    degreeHint_vocational: 'Buong pangalan ng kurso.',
    degreeHint_college: 'Nang buo, hal. BACHELOR OF SCIENCE IN PSYCHOLOGY.',
    degreeHint_graduate: 'Nang buo, hal. MASTER OF ARTS IN HISTORY.',
    fromYear: 'Pumasok mula (taon)',
    toYear: 'Hanggang (taon)',
    yearGraduated: 'Taon ng pagtatapos',
    yearGraduatedHint: 'Kung nagtapos ka.',
    highestLevelUnits: 'Pinakamataas na antas o units na natapos',
    highestLevelUnitsHint: 'Kung hindi nagtapos lamang, hal. Grade 9, o 72 units.',
    honors: 'Scholarship o academic honors na natanggap',
    honorsHint: 'Iwanang blangko kung wala.',
  },
  issues: {
    schoolName: 'Isulat ang pangalan ng paaralan.',
    educationOutcome:
      'Ilagay ang taon ng pagtatapos, o ang pinakamataas na antas o units na natapos.',
    educationBothOutcomes:
      'Punan lang ito kung hindi ka nagtapos. Naglagay ka rin ng taon ng pagtatapos.',
  },
};

export default education;
