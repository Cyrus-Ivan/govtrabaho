import type { DeepStrings } from '../types';
import type en from '../en/work';

const work: DeepStrings<typeof en> = {
  work: {
    title: 'Karanasan sa trabaho',
    hint: 'Isama ang trabaho sa pribadong sektor. Magsimula sa kasalukuyan o pinakahuling trabaho. Isulat nang buo ang titulo ng posisyon at pangalan ng ahensya o kumpanya. Huwag paikliin.',
    na: 'Hindi angkop: wala pa akong karanasan sa trabaho',
    entry: 'Trabaho {{n}}',
    add: 'Magdagdag ng trabaho',
    empty: 'Wala pang naidagdag na trabaho.',
    sort: 'Ayusin ayon sa petsa (pinakabago muna)',
    overflow:
      'May puwang ang pahina 2 ng form para sa {{rows}} trabaho. Ang iba ay ipi-print sa karagdagang sheet (C8).',
    noSalaryColumns:
      'Walang hanay para sa buwanang sahod at salary grade ang form na 2025, kaya nakatago ang mga ito. Itatabi ang tina-type mo para sa form na 2026 at 2017.',
    from: 'Mula',
    to: 'Hanggang',
    dateHint: 'Gamitin ang {{format}}.',
    present: 'Kasalukuyan akong nagtatrabaho rito (PRESENT ang ipi-print)',
    positionTitle: 'Titulo ng posisyon',
    positionTitleHint: 'Buong titulo, hal. Administrative Officer II, hindi AO II.',
    agency: 'Departamento, ahensya, opisina o kumpanya',
    agencyHint: 'Buong pangalan, hal. Department of Education, hindi DepEd.',
    monthlySalary: 'Buwanang sahod',
    monthlySalaryHint: 'Sa numero, hal. 21,877.00.',
    salaryGradeStep: 'Salary/job/pay grade at step',
    salaryGradeStepHint: 'Format na 00-0, hal. 24-2. Iwanang blangko kung hindi angkop.',
    appointmentStatus: 'Status ng appointment',
    appointmentStatusHint: 'hal. Permanent, Temporary, Casual, Contractual, Job Order.',
    governmentService: 'Serbisyo sa gobyerno?',
    yes: 'Oo',
    no: 'Hindi',
  },
  issues: {
    workBeforeBirth: 'Suriin ang taon: bago ka pa ipinanganak ito.',
    workOrder: 'Hinihingi ng form na mauna ang pinakabago mong trabaho.',
    workFrom: 'Idagdag ang petsa ng pagsisimula.',
    workTo: 'Idagdag ang petsa ng pag-alis, o i-tsek ang “Kasalukuyan akong nagtatrabaho rito”.',
    workDateOrder: 'Mas maaga ang petsang ito kaysa sa petsa ng pagsisimula.',
    positionTitle: 'Isulat nang buo ang titulo ng posisyon.',
    workAgency: 'Isulat ang buong pangalan ng ahensya o kumpanya.',
    salaryPositive: 'Ilagay ang buwanang sahod, hal. 21,877.00.',
    salaryGradeFormat: 'Gamitin ang format na 00-0: grade, gitling, saka step, hal. 24-2 o 01-1.',
    amountInvalid: 'Maglagay ng halaga sa numero, hal. 21,877.00.',
  },
};

export default work;
