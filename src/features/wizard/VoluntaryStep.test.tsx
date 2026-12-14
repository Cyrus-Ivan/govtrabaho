import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { emptyVoluntary } from '@/forms/voluntary';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { VoluntaryStep } from './VoluntaryStep';

function setup(edit: (p: Profile) => void = () => {}) {
  const profile = createEmptyProfile();
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<VoluntaryStep />);
  return { user, voluntary: () => useSession.getState().profile!.voluntary };
}

const entries = () => screen.queryAllByRole('heading', { level: 3, name: /^Organization \d+$/ });

describe('VoluntaryStep', () => {
  afterEach(() => useSession.getState().reset());

  it('adds an entry, focuses it, and stores dates and hours', async () => {
    const { user, voluntary } = setup();
    expect(screen.getByText('No voluntary work added yet.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add an organization' }));
    expect(screen.getByLabelText('Name and address of organization')).toHaveFocus();
    await user.paste('Philippine Red Cross, Manila');
    await user.type(screen.getByLabelText('From'), '07032020');
    await user.type(screen.getByLabelText('To'), '08032020');
    await user.type(screen.getByLabelText('Number of hours'), '12.5');
    await user.click(screen.getByLabelText('Position / nature of work'));
    await user.paste('Volunteer');
    expect(voluntary().items).toEqual([
      expect.objectContaining({
        organization: 'Philippine Red Cross, Manila',
        from: '2020-03-07',
        to: '2020-03-08',
        hours: 12.5,
        position: 'Volunteer',
      }),
    ]);
  });

  it('limits every text input', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add an organization' }));
    const inputs = screen.getAllByRole('textbox');
    expect(inputs).toHaveLength(5);
    for (const input of inputs) expect(input).toHaveAttribute('maxLength');
  });

  it('hides the list when not applicable, keeping the entries', async () => {
    const { user, voluntary } = setup((p) => {
      p.voluntary.items = [{ ...emptyVoluntary('a'), organization: 'Gawad Kalinga' }];
    });
    await user.click(screen.getByLabelText(/I have no voluntary work/));
    expect(entries()).toHaveLength(0);
    expect(voluntary()).toMatchObject({ na: true, items: [{ organization: 'Gawad Kalinga' }] });
  });

  it('shows an error when the end date is before the start date', async () => {
    const { user } = setup((p) => {
      p.voluntary.items = [{ ...emptyVoluntary('a'), organization: 'Gawad Kalinga' }];
    });
    await user.type(screen.getByLabelText('From'), '07032020');
    await user.type(screen.getByLabelText('To'), '01012020');
    await user.tab();
    expect(screen.getByText('This date is before the start date.')).toBeInTheDocument();
  });

  it('moves and removes entries, and notes the continuation sheet after 7', async () => {
    const { user, voluntary } = setup((p) => {
      p.voluntary.items = Array.from({ length: 8 }, (_, i) => ({
        ...emptyVoluntary(`v${i}`),
        organization: `Org ${i + 1}`,
      }));
    });
    const eighth = entries()[7]!.closest('li')!;
    expect(within(eighth).getByText(/continuation sheet \(C9\)/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Move Organization 2 up' }));
    expect(
      voluntary()
        .items.slice(0, 2)
        .map((e) => e.organization),
    ).toEqual(['Org 2', 'Org 1']);
    await user.click(screen.getByRole('button', { name: 'Remove Organization 1' }));
    expect(voluntary().items).toHaveLength(7);
    expect(screen.queryByText(/continuation sheet/)).not.toBeInTheDocument();
  });
});
