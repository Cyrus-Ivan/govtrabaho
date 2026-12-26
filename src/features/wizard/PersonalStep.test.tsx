import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PdsVersionId } from '@/forms/versions';
import { createEmptyProfile } from '@/model/profile';
import { profileSchema } from '@/model/schema';
import { useSession } from '@/stores/session';
import '@/i18n';
import { PersonalStep } from './PersonalStep';

function setup(version: PdsVersionId = 'pds-2026') {
  const profile = createEmptyProfile();
  profile.meta.pdsVersion = version;
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<PersonalStep />);
  return { user, personal: () => useSession.getState().profile!.personal };
}

describe('PersonalStep', () => {
  afterEach(() => useSession.getState().reset());

  it('limits every text input, so autosave and saved files stay valid', () => {
    setup();
    const inputs = screen.getAllByRole('textbox');
    expect(inputs.length).toBeGreaterThan(20);
    for (const input of inputs) expect(input).toHaveAttribute('maxLength');
  });

  it('keeps a height typed in centimeters storable, and offers to convert it', async () => {
    const { user, personal } = setup();
    const height = screen.getByRole('textbox', { name: /height/i });
    await user.type(height, '165');
    await user.type(screen.getByRole('textbox', { name: /weight/i }), '650');
    // Out of range is a warning to the user, never a reason to stop saving.
    expect(profileSchema.safeParse(useSession.getState().profile).success).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Use 1.65 m' }));
    expect(personal().heightM).toBe(1.65);
    expect(height).toHaveValue('1.65');
    expect(screen.queryByRole('button', { name: /^use /i })).not.toBeInTheDocument();
  });

  it('shows the 2026 labels and IDs', () => {
    setup('pds-2026');
    expect(screen.getByRole('group', { name: /sex at birth/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/UMID/)).toBeInTheDocument();
    expect(screen.getByLabelText(/PhilSys/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/GSIS/)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/date of birth/i)).toHaveAttribute('placeholder', 'dd/mm/yyyy');
  });

  it('shows the 2017 labels and IDs', () => {
    setup('pds-2017');
    expect(screen.getByRole('group', { name: /^sex$/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/GSIS/)).toBeInTheDocument();
    expect(screen.getByLabelText(/SSS/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/UMID/)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/date of birth/i)).toHaveAttribute('placeholder', 'mm/dd/yyyy');
  });

  it('stores a typed date as ISO only once it is complete', async () => {
    const { user, personal } = setup('pds-2026');
    const date = screen.getByLabelText(/date of birth/i);
    await user.type(date, '0703');
    expect(date).toHaveValue('07/03/');
    expect(personal().birthDate).toBe('');
    await user.type(date, '1990');
    expect(personal().birthDate).toBe('1990-03-07');
  });

  it('explains an impossible date after leaving the field', async () => {
    const { user, personal } = setup('pds-2026');
    const date = screen.getByLabelText(/date of birth/i);
    await user.type(date, '31041990');
    await user.tab();
    expect(personal().birthDate).toBe('');
    expect(screen.getByText(/not a valid date/i)).toBeInTheDocument();
  });

  it('reveals follow-up fields for "Other/s" and dual citizenship', async () => {
    const { user, personal } = setup();
    expect(screen.queryByLabelText(/specify civil status/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Other/s' }));
    expect(screen.getByLabelText(/specify civil status/i)).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Dual citizenship' }));
    await user.click(screen.getByRole('radio', { name: 'By naturalization' }));
    await user.selectOptions(screen.getByLabelText(/^country/i), 'Japan');
    expect(personal().citizenship).toEqual({
      type: 'dual',
      dualBy: 'naturalization',
      country: 'Japan',
    });
  });

  it('hides the permanent address when it is the same as residential', async () => {
    const { user } = setup();
    expect(screen.getAllByLabelText('Barangay')).toHaveLength(2);
    await user.click(screen.getByLabelText(/same as my residential address/i));
    expect(screen.getAllByLabelText('Barangay')).toHaveLength(1);
  });

  it('stores height and weight as numbers and flags out-of-range values on blur', async () => {
    const { user, personal } = setup();
    await user.type(screen.getByRole('textbox', { name: 'Height' }), '1,65');
    expect(personal().heightM).toBe(1.65);
    await user.clear(screen.getByRole('textbox', { name: 'Weight' }));
    await user.type(screen.getByRole('textbox', { name: 'Weight' }), '1000');
    expect(screen.queryByText(/between 2 and 300/)).not.toBeInTheDocument();
    await user.tab();
    expect(screen.getByText(/between 2 and 300/)).toBeInTheDocument();
  });
});
