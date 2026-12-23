import type { ComponentType } from 'react';
import { EducationStep } from './EducationStep';
import { EligibilityStep } from './EligibilityStep';
import { FamilyStep } from './FamilyStep';
import { LearningStep } from './LearningStep';
import { OtherStep } from './OtherStep';
import { PersonalStep } from './PersonalStep';
import { QuestionsStep } from './QuestionsStep';
import { ReferencesStep } from './ReferencesStep';
import { SignatureStep } from './SignatureStep';
import type { StepId } from './steps';
import { WorkStep } from './WorkStep';
import { VoluntaryStep } from './VoluntaryStep';
import { WesStep } from './WesStep';

/** The form for each wizard step. Steps without an entry show the "being built" placeholder. */
export const SECTION_COMPONENTS: Partial<Record<StepId, ComponentType>> = {
  personal: PersonalStep,
  family: FamilyStep,
  education: EducationStep,
  eligibility: EligibilityStep,
  work: WorkStep,
  voluntary: VoluntaryStep,
  learning: LearningStep,
  other: OtherStep,
  questions: QuestionsStep,
  references: ReferencesStep,
  signature: SignatureStep,
  wes: WesStep,
};
