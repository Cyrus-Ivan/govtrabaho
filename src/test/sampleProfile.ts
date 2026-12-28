import { emptyEducation } from '@/forms/education';
import { emptyEligibility } from '@/forms/eligibility';
import { emptyLearning } from '@/forms/learning';
import { emptyVoluntary } from '@/forms/voluntary';
import { emptyWesEntry } from '@/forms/wes';
import { emptyWork } from '@/forms/work';
import { createEmptyProfile, type Profile } from '@/model/profile';

/** A filled-in profile of a fictional applicant, for tests of the forms and the exports. */
export function sampleProfile(): Profile {
  const p = createEmptyProfile(new Date('2026-01-15T00:00:00Z'));
  p.personal.name = {
    surname: 'Dela Cruz',
    firstName: 'Juana',
    middleName: 'Santos',
    nameExtension: 'Jr.',
  };
  p.personal.birthDate = '1990-03-07';
  p.personal.birthPlace = 'Quezon City';
  p.personal.sexAtBirth = 'female';
  p.personal.civilStatus = 'married';
  p.personal.heightM = 1.6;
  p.personal.weightKg = 55;
  p.personal.bloodType = 'O+';
  p.personal.ids.tin = '123-456-789-000';
  p.personal.citizenship = { type: 'dual', dualBy: 'birth', country: 'Canada' };
  p.personal.residentialAddress = {
    houseBlockLot: '12',
    street: 'Sampaguita Street',
    subdivision: 'Maligaya Village',
    barangay: 'Barangay Uno',
    cityMunicipality: 'Quezon City',
    province: 'Metro Manila',
    zipCode: '1100',
  };
  p.personal.permanentSameAsResidential = true;
  p.personal.mobile = '09171234567';
  p.personal.email = 'juana@example.com';
  p.family.spouse.name = {
    surname: 'Dela Cruz',
    firstName: 'Pedro',
    middleName: 'Reyes',
    nameExtension: '',
  };
  p.family.father = { surname: 'Santos', firstName: 'Jose', middleName: 'Lim', nameExtension: '' };
  p.family.mother = { surname: 'Ramos', firstName: 'Maria', middleName: 'Cruz', nameExtension: '' };
  p.family.children.items = [{ id: 'c1', fullName: 'Ana Dela Cruz', birthDate: '2015-06-01' }];
  p.education = [
    { ...emptyEducation('ed1', 'elementary'), school: 'Maligaya Elementary School' },
    { ...emptyEducation('ed2', 'secondary'), school: 'Maligaya National High School' },
  ];
  p.eligibility.items = [
    {
      ...emptyEligibility('el1'),
      name: 'Career Service Professional',
      rating: '85.5',
      examDate: '2012-08-05',
      examPlace: 'Manila',
    },
  ];
  p.work.items = [
    {
      ...emptyWork('w1'),
      from: '2021-03-01',
      present: true,
      positionTitle: 'Administrative Officer V',
      agency: 'Department of Education',
      monthlySalary: 43030,
      salaryGradeStep: '18-2',
      appointmentStatus: 'Permanent',
      governmentService: true,
    },
    {
      ...emptyWork('w2'),
      from: '2016-02-11',
      to: '2021-02-28',
      positionTitle: 'Human Resource Assistant',
      agency: 'Maligaya Trading Corporation',
      appointmentStatus: 'Regular',
      governmentService: false,
    },
  ];
  p.voluntary.items = [
    {
      ...emptyVoluntary('v1'),
      organization: 'Philippine Red Cross, Manila',
      from: '2020-03-07',
      to: '2020-03-08',
      hours: 16,
      position: 'Volunteer',
    },
  ];
  p.learning.items = [
    {
      ...emptyLearning('l1'),
      title: 'Records Management Training',
      from: '2022-05-02',
      to: '2022-05-04',
      hours: 24,
      type: 'Technical',
      sponsor: 'Civil Service Commission',
    },
  ];
  p.other = {
    ...p.other,
    skills: ['Data encoding'],
    distinctions: ['Employee of the Year'],
    memberships: ['Philippine Association of HR Practitioners'],
  };
  for (const q of Object.values(p.questions)) q.answer = false;
  p.references = [
    { name: 'Rosa M. Bautista', address: 'Quezon City', contact: '09170000001' },
    { name: 'Carlos P. Garcia', address: 'Manila', contact: '09170000002' },
    { name: 'Elena T. Flores', address: 'Pasig City', contact: 'elena@example.com' },
  ];
  p.declaration.governmentId = {
    type: 'Passport',
    number: 'P1234567A',
    issuedDate: '2020-01-15',
    issuedPlace: 'Manila',
  };
  p.declaration.dateAccomplished = '2026-12-20';
  p.wes.targetPosition = 'Supervising Administrative Officer';
  p.wes.entries = [
    {
      ...emptyWesEntry('we1', 'w1'),
      officeUnit: 'Human Resource Management Division',
      supervisor: 'Maria Santos',
      agencyLocation: 'Pasig City, Metro Manila',
      accomplishments: ['Cleared a backlog of 1,200 personnel records in six months.'],
      duties: [
        'Supervise the processing of appointments and personnel actions.',
        'Prepare reports on staffing for the division chief.',
      ],
    },
  ];
  return p;
}
