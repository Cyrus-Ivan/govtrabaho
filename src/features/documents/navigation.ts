import { useNavigate } from '@tanstack/react-router';
import type { StepId } from '@/features/wizard/steps';

/** Go to a document in the editor. The editor loads it from this browser by the id in the URL. */
export function useOpenDocument() {
  const navigate = useNavigate();
  return (docId: string, step: StepId = 'personal') =>
    navigate({ to: '/pds/d/$docId/$step', params: { docId, step } });
}
