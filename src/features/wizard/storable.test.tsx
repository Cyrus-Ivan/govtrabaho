import { fireEvent, render, screen } from '@testing-library/react';
import type { PdsVersionId } from '@/forms/versions';
import { emptyWork } from '@/forms/work';
import { createEmptyProfile } from '@/model/profile';
import { profileSchema } from '@/model/schema';
import { useSession } from '@/stores/session';
import '@/i18n';
import { SECTION_COMPONENTS } from './sections';
import { type StepId } from './steps';

const FORM_STEPS: StepId[] = [
  'personal',
  'family',
  'education',
  'eligibility',
  'work',
  'voluntary',
  'learning',
  'other',
  'questions',
  'references',
  'wes',
];

/** The newest and the oldest form; between them they show every field. */
const VERSIONS: PdsVersionId[] = ['pds-2026', 'pds-2017'];

/** Things people type by mistake; one of them may never stop the whole document from saving. */
const EXTREMES = ['9'.repeat(5000), '165', '-1', 'ñ₱😀'.repeat(2000)];

describe('whatever is typed in a field can be stored', () => {
  afterEach(() => useSession.getState().reset());

  it.each(FORM_STEPS.flatMap((step) => VERSIONS.map((version) => [step, version] as const)))(
    '%s, %s',
    (step, version) => {
      const profile = createEmptyProfile();
      profile.meta.pdsVersion = version;
      if (step === 'wes')
        profile.work.items = [{ ...emptyWork('w'), from: '2020-01-01', positionTitle: 'Clerk' }];
      useSession.setState({ profile, status: 'ready' });
      const Section = SECTION_COMPONENTS[step];
      render(<Section />);
      // Open what is closed: one entry in every list, and "Yes" to every question.
      for (const button of screen.queryAllByRole('button', { name: /^Add/ }))
        fireEvent.click(button);
      for (const radio of screen.queryAllByRole('radio', { name: 'Yes' })) fireEvent.click(radio);

      const fields = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        'input:not([type=radio], [type=checkbox], [type=date], [type=file]), textarea',
      );
      expect(fields.length).toBeGreaterThan(0);
      for (const field of fields)
        for (const text of EXTREMES) {
          // The browser enforces maxLength while typing; a test has to do it.
          const value = field.maxLength > 0 ? text.slice(0, field.maxLength) : text;
          fireEvent.change(field, { target: { value } });
          fireEvent.blur(field);
          const stored = profileSchema.safeParse(useSession.getState().profile);
          expect(
            stored.success ? '' : `${field.id}: ${JSON.stringify(stored.error.issues[0])}`,
          ).toBe('');
        }
    },
    60_000,
  );
});
