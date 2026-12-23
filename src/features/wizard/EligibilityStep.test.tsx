import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { emptyEligibility } from '@/forms/eligibility';
import type { PdsVersionId } from '@/forms/versions';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { EligibilityStep } from './EligibilityStep';

function setup(edit: (p: Profile) => void = () => {}, version: PdsVersionId = 'pds-2026') {
  const profile = createEmptyProfile();
  profile.meta.pdsVersion = version;
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<EligibilityStep />);
  return { user, eligibility: () => useSession.getState().profile!.eligibility };
}

const oneEntry = (p: Profile) => void (p.eligibility.items = [emptyEligibility('a')]);

describe('EligibilityStep', () => {
  afterEach(() => useSession.getState().reset());

  it('limits every text input', () => {
    setup(oneEntry);
    // Text inputs, including the name with suggestions (a combobox).
    const inputs = document.querySelectorAll(
      'input:not([type="checkbox"]):not([type="radio"]):not([type="date"])',
    );
    expect(inputs).toHaveLength(6);
    for (const input of inputs) expect(input).toHaveAttribute('maxLength');
    expect(screen.getByLabelText('Rating')).toHaveAttribute('maxLength', '20');
    expect(screen.getByLabelText('License number')).toHaveAttribute('maxLength', '60');
  });

  it('adds an eligibility, focuses its name, and stores the entry', async () => {
    const { user, eligibility } = setup();
    expect(screen.getByText('No eligibilities added yet.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add an eligibility' }));
    const name = screen.getByLabelText('Eligibility');
    expect(name).toHaveFocus();
    await user.paste('Career Service Professional');
    await user.type(screen.getByLabelText('Date of examination or conferment'), '15082015');
    expect(eligibility().items).toEqual([
      expect.objectContaining({ name: 'Career Service Professional', examDate: '2015-08-15' }),
    ]);
  });

  it('suggests the eligibilities named in the guide', () => {
    setup(oneEntry);
    const name = screen.getByLabelText('Eligibility');
    const list = document.getElementById(name.getAttribute('list')!)!;
    const options = [...list.querySelectorAll('option')].map((o) => o.value);
    expect(options).toContain('Career Service Professional');
    expect(options).toContain('RA 1080 (Board/Bar)');
    expect(options).toHaveLength(10);
  });

  it('hides the list when not applicable, keeping the entries', async () => {
    const { user, eligibility } = setup(oneEntry);
    await user.click(screen.getByLabelText(/I have no civil service eligibility/));
    expect(screen.queryByLabelText('Eligibility')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add an eligibility' })).not.toBeInTheDocument();
    expect(eligibility()).toMatchObject({ na: true, items: [{ id: 'a' }] });
  });

  it('uses the version’s wording for the license validity', () => {
    setup(oneEntry, 'pds-2017');
    expect(screen.getByLabelText('License date of validity')).toBeInTheDocument();
    expect(screen.queryByLabelText('License valid until')).not.toBeInTheDocument();
  });

  it('notes when eligibilities no longer fit on page 2', () => {
    setup((p) => {
      p.eligibility.items = Array.from({ length: 8 }, (_, i) => emptyEligibility(`e${i}`));
    });
    const eighth = screen.getAllByRole('heading', { level: 3 })[7]!.closest('li')!;
    expect(within(eighth).getByText(/room for 7 eligibilities/)).toBeInTheDocument();
  });

  it('shows a warning for a license number without a validity date', async () => {
    const { user } = setup(oneEntry);
    await user.click(screen.getByLabelText('Eligibility'));
    await user.paste('RA 1080 (Board/Bar)');
    await user.type(screen.getByLabelText('License number'), '0123456');
    const validUntil = screen.getByLabelText('License valid until');
    await user.click(validUntil);
    await user.tab();
    expect(await screen.findByText(/Add the date the license is valid until/)).toBeInTheDocument();
  });
});
