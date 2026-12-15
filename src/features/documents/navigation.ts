import { useNavigate } from '@tanstack/react-router';
import type { StepId } from '@/features/wizard/steps';
import { useSession } from '@/stores/session';

/** Make a document the active one and go to it in the editor. */
export function useOpenDocument() {
  const navigate = useNavigate();
  return async (docId: string, step: StepId = 'personal') => {
    if (await useSession.getState().switchProfile(docId))
      await navigate({ to: '/pds/$step', params: { step } });
  };
}
