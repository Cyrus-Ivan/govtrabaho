import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { todayIso } from '@/lib/dates';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { ReferencesStep } from './ReferencesStep';

function setup(edit: (p: Profile) => void = () => {}) {
  const profile = createEmptyProfile();
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<ReferencesStep />);
  return { user, profile: () => useSession.getState().profile! };
}

const reference = (n: number) => screen.getByRole('region', { name: `Reference ${n}` });

describe('ReferencesStep', () => {
  afterEach(() => useSession.getState().reset());

  it('limits every text input', () => {
    setup();
    const inputs = screen.getAllByRole('textbox');
    // 3 references × 3, ID type, number, issuance date and place, date accomplished.
    expect(inputs.length + screen.getAllByRole('combobox').length).toBe(14);
    for (const input of [...inputs, ...screen.getAllByRole('combobox')])
      expect(input).toHaveAttribute('maxLength');
  });

  it('stores the three references', async () => {
    const { user, profile } = setup();
    await user.type(within(reference(2)).getByLabelText('Name'), 'Maria L. Santos');
    await user.type(
      within(reference(2)).getByLabelText('Office / residential address'),
      'Quezon City',
    );
    await user.type(
      within(reference(2)).getByLabelText('Contact no. and/or e-mail'),
      '0917 123 4567',
    );
    expect(profile().references[1]).toEqual({
      name: 'Maria L. Santos',
      address: 'Quezon City',
      contact: '0917 123 4567',
    });
  });

  it('uses the 2017 column headings for the 2017 form', () => {
    setup((p) => void (p.meta.pdsVersion = 'pds-2017'));
    expect(within(reference(1)).getByLabelText('Address')).toBeInTheDocument();
    expect(within(reference(1)).getByLabelText('Telephone no.')).toBeInTheDocument();
  });

  it('flags a contact that is neither a phone number nor an e-mail', async () => {
    const { user } = setup();
    const contact = within(reference(1)).getByLabelText('Contact no. and/or e-mail');
    await user.type(contact, 'call me');
    await user.tab();
    expect(contact).toHaveAccessibleDescription(/Use a phone number or an e-mail address/);
  });

  it('stores the government ID and fills the date accomplished with today', async () => {
    const { user, profile } = setup();
    await user.type(screen.getByLabelText('Government-issued ID'), 'Passport');
    await user.type(screen.getByLabelText('ID/License/Passport no.'), 'P1234567A');
    await user.type(screen.getByLabelText('Date of issuance'), '15012020');
    await user.type(screen.getByLabelText('Place of issuance'), 'DFA Manila');
    await user.click(screen.getByRole('button', { name: 'Use today' }));
    expect(profile().declaration).toMatchObject({
      governmentId: {
        type: 'Passport',
        number: 'P1234567A',
        issuedDate: '2020-01-15',
        issuedPlace: 'DFA Manila',
      },
      dateAccomplished: todayIso(),
    });
  });

  it('shows a date accomplished in the future as an error', () => {
    setup((p) => void (p.declaration.dateAccomplished = '2999-01-01'));
    expect(screen.getByRole('textbox', { name: 'Date accomplished' })).toHaveAccessibleDescription(
      'This date is in the future.',
    );
  });
});
