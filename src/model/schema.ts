import { z } from 'zod';
import { PDS_VERSIONS, WES_VERSIONS } from '@/forms/versions';
import { CUSTOM_PAPER_MAX_MM, CUSTOM_PAPER_MIN_MM } from './paper';
import {
  EDUCATION_LEVELS,
  LABEL_MAX,
  LONG_TEXT_MAX,
  PROFILE_SCHEMA_VERSION,
  QUESTION_IDS,
  TEXT_MAX,
} from './constants';

/* Zod schemas. Loaded on demand (storage, file import), never on the first paint. */

const customDimension = z.number().min(CUSTOM_PAPER_MIN_MM).max(CUSTOM_PAPER_MAX_MM);

export const paperSizeSchema = z.discriminatedUnion('preset', [
  z.object({ preset: z.enum(['long', 'legal', 'a4', 'letter']) }),
  z.object({ preset: z.literal('custom'), widthMm: customDimension, heightMm: customDimension }),
]);
export const paperSettingsSchema = z.object({
  size: paperSizeSchema,
  scaling: z.enum(['fit', 'actual']),
  margins: z.enum(['normal', 'narrow']),
});
/**
 * Canonical, version-independent profile (plan §5.3).
 *
 * This is the *storage* schema. It accepts drafts: text fields may be empty and dates may be ''.
 * Completeness and format checks (required fields, N/A rules, version rules) live in the
 * validation layers that come later, not here.
 */

/** ISO calendar date (YYYY-MM-DD) or empty while drafting. */
export const isoDateOrEmpty = z.union([z.iso.date(), z.literal('')]);
/** Year (YYYY) or empty. */
export const yearOrEmpty = z.union([z.string().regex(/^\d{4}$/), z.literal('')]);

const text = z.string().max(TEXT_MAX);
const longText = z.string().max(LONG_TEXT_MAX);
const id = z.string().min(1).max(64);

/** A repeating section that can be marked "Not applicable" (exports write N/A). */
const naSection = <T extends z.ZodType>(item: T) =>
  z.object({ na: z.boolean(), items: z.array(item).max(200) });

export const addressSchema = z.object({
  houseBlockLot: text,
  street: text,
  subdivision: text,
  barangay: text,
  cityMunicipality: text,
  province: text,
  zipCode: z.string().max(10),
});

export const personNameSchema = z.object({
  surname: text,
  firstName: text,
  middleName: text,
  nameExtension: text,
});

export const childSchema = z.object({ id, fullName: text, birthDate: isoDateOrEmpty });

export const educationSchema = z.object({
  id,
  level: z.enum(EDUCATION_LEVELS),
  school: text,
  degree: text,
  fromYear: yearOrEmpty,
  toYear: yearOrEmpty,
  highestLevelUnits: text,
  yearGraduated: yearOrEmpty,
  honors: text,
});

export const eligibilitySchema = z.object({
  id,
  name: text,
  rating: z.string().max(20),
  examDate: isoDateOrEmpty,
  examPlace: text,
  licenseNumber: z.string().max(60),
  validUntil: isoDateOrEmpty,
});

export const workSchema = z.object({
  id,
  from: isoDateOrEmpty,
  to: isoDateOrEmpty,
  present: z.boolean(),
  positionTitle: text,
  agency: text,
  /** Kept even when a version does not print it (e.g. PDS 2025). */
  monthlySalary: z.number().nonnegative().nullable(),
  /** Format "00-0" (grade-step), e.g. "24-2". */
  salaryGradeStep: z.string().max(10),
  appointmentStatus: text,
  governmentService: z.boolean().nullable(),
});

export const voluntarySchema = z.object({
  id,
  organization: text,
  from: isoDateOrEmpty,
  to: isoDateOrEmpty,
  hours: z.number().nonnegative().nullable(),
  position: text,
});

export const learningSchema = z.object({
  id,
  title: text,
  from: isoDateOrEmpty,
  to: isoDateOrEmpty,
  hours: z.number().nonnegative().nullable(),
  type: text,
  sponsor: text,
});

export const answerSchema = z.object({
  answer: z.boolean().nullable(),
  details: longText,
  /** 35b: date the case was filed. */
  dateFiled: isoDateOrEmpty.optional(),
  /** 35b: status of the case(s). */
  caseStatus: text.optional(),
  /** 39: country. */
  country: text.optional(),
  /** 40b / 40c: PWD or Solo Parent ID number. */
  idNumber: z.string().max(60).optional(),
});

export const referenceSchema = z.object({ name: text, address: text, contact: text });

export const wesEntrySchema = z.object({
  id,
  /** Links to a WorkEntry; position/agency/dates come from there. */
  workId: id,
  include: z.boolean(),
  officeUnit: text,
  supervisor: text,
  agencyLocation: text,
  accomplishments: z.array(longText).max(50),
  duties: z.array(longText).max(50),
});

export const profileSchema = z.object({
  id,
  schemaVersion: z.literal(PROFILE_SCHEMA_VERSION),
  meta: z.object({
    label: z.string().max(LABEL_MAX),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    pdsVersion: z.enum(PDS_VERSIONS),
    wesVersion: z.enum(WES_VERSIONS),
    paper: paperSettingsSchema,
    /** Print the PDS answers in capital letters. Files from before this setting have none. */
    uppercase: z.boolean().default(true),
  }),
  personal: z.object({
    name: personNameSchema,
    birthDate: isoDateOrEmpty,
    birthPlace: text,
    sexAtBirth: z.enum(['female', 'male']).nullable(),
    civilStatus: z.enum(['single', 'married', 'widowed', 'separated', 'other']).nullable(),
    civilStatusOther: text,
    /** Any amount is storable; the usual range is checked in `forms/validate/personal.ts`. */
    heightM: z.number().nonnegative().nullable(),
    weightKg: z.number().nonnegative().nullable(),
    bloodType: z.string().max(5),
    ids: z.object({
      umid: z.string().max(40),
      gsis: z.string().max(40),
      sss: z.string().max(40),
      pagibig: z.string().max(40),
      philhealth: z.string().max(40),
      philsys: z.string().max(40),
      tin: z.string().max(40),
      agencyEmployeeNo: z.string().max(40),
    }),
    citizenship: z.object({
      type: z.enum(['filipino', 'dual']).nullable(),
      dualBy: z.enum(['birth', 'naturalization']).nullable(),
      country: text,
    }),
    residentialAddress: addressSchema,
    permanentSameAsResidential: z.boolean(),
    permanentAddress: addressSchema,
    telephone: z.string().max(40),
    mobile: z.string().max(40),
    email: z.string().max(254),
  }),
  family: z.object({
    spouse: z.object({
      na: z.boolean(),
      name: personNameSchema,
      occupation: text,
      employer: text,
      businessAddress: text,
      telephone: z.string().max(40),
    }),
    father: personNameSchema,
    /** Mother's maiden name; nameExtension is unused. */
    mother: personNameSchema,
    children: naSection(childSchema),
  }),
  education: z.array(educationSchema).max(50),
  eligibility: naSection(eligibilitySchema),
  work: naSection(workSchema),
  voluntary: naSection(voluntarySchema),
  learning: naSection(learningSchema),
  other: z.object({
    skills: z.array(text).max(100),
    distinctions: z.array(text).max(100),
    memberships: z.array(text).max(100),
    /** Lists marked "Not applicable". Files from before this setting have none. */
    na: z
      .object({ skills: z.boolean(), distinctions: z.boolean(), memberships: z.boolean() })
      .default(() => ({ skills: false, distinctions: false, memberships: false })),
  }),
  questions: z.record(z.enum(QUESTION_IDS), answerSchema),
  references: z.array(referenceSchema).length(3),
  declaration: z.object({
    governmentId: z.object({
      type: text,
      number: z.string().max(60),
      issuedDate: isoDateOrEmpty,
      issuedPlace: text,
    }),
    photoAssetId: z.string().max(64).nullable(),
    signatureAssetId: z.string().max(64).nullable(),
    dateAccomplished: isoDateOrEmpty,
  }),
  wes: z.object({
    targetPosition: text,
    entries: z.array(wesEntrySchema).max(200),
  }),
});

export type Profile = z.infer<typeof profileSchema>;
export type WorkEntry = z.infer<typeof workSchema>;
export type EducationEntry = z.infer<typeof educationSchema>;
export type Address = z.infer<typeof addressSchema>;
export type PersonName = z.infer<typeof personNameSchema>;
