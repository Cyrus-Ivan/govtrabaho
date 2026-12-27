import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { emptyLearning } from '@/forms/learning';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { LearningStep } from './LearningStep';

function setup(edit: (p: Profile) => void = () => {}) {
  const profile = createEmptyProfile();
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<LearningStep />);
  return { user, learning: () => useSession.getState().profile!.learning };
}

const entries = () => screen.queryAllByRole('heading', { level: 3, name: /^Training \d+$/ });

describe('LearningStep', () => {
  afterEach(() => useSession.getState().reset());

  it('adds a training, focuses it, and stores its fields', async () => {
    const { user, learning } = setup();
    expect(screen.getByText('No trainings added yet.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add a training' }));
    expect(screen.getByLabelText('Title of L&D intervention / training program')).toHaveFocus();
    await user.paste('Basic Course on Records Management');
    await user.type(screen.getByLabelText('From'), '01052024');
    await user.type(screen.getByLabelText('Number of hours'), '24');
    await user.click(screen.getByLabelText('Type of L&D'));
    await user.paste('Technical');
    await user.click(screen.getByLabelText('Conducted / sponsored by'));
    await user.paste('Civil Service Commission');
    expect(learning().items).toEqual([
      expect.objectContaining({
        title: 'Basic Course on Records Management',
        from: '2024-05-01',
        hours: 24,
        type: 'Technical',
        sponsor: 'Civil Service Commission',
      }),
    ]);
  });

  it('limits every text input and suggests the types of L&D', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add a training' }));
    const inputs = screen.getAllByRole('textbox').concat(screen.getAllByRole('combobox'));
    expect(inputs).toHaveLength(6);
    for (const input of inputs) expect(input).toHaveAttribute('maxLength');
    const type = screen.getByLabelText('Type of L&D');
    const list = document.getElementById(type.getAttribute('list')!)!;
    expect([...list.querySelectorAll('option')].map((o) => o.value)).toEqual([
      'Managerial',
      'Supervisory',
      'Technical',
      'Foundation',
    ]);
  });

  it('warns when the sponsor is abbreviated', async () => {
    const { user } = setup((p) => {
      p.learning.items = [{ ...emptyLearning('a'), title: 'Leadership' }];
    });
    await user.click(screen.getByLabelText('Conducted / sponsored by'));
    await user.paste('CSC');
    await user.tab();
    expect(screen.getByText(/CSC → Civil Service Commission/)).toBeInTheDocument();
  });

  it('hides the list when not applicable, keeping the entries', async () => {
    const { user, learning } = setup((p) => {
      p.learning.items = [{ ...emptyLearning('a'), title: 'Leadership' }];
    });
    await user.click(screen.getByLabelText(/I have no trainings/));
    expect(entries()).toHaveLength(0);
    expect(learning()).toMatchObject({ na: true, items: [{ title: 'Leadership' }] });
  });

  it('sorts newest first and notes the continuation sheet after 21', async () => {
    const { user, learning } = setup((p) => {
      p.learning.items = Array.from({ length: 22 }, (_, i) => ({
        ...emptyLearning(`l${i}`),
        title: `T${i}`,
        from: `20${String(i + 1).padStart(2, '0')}-01-01`,
      }));
    });
    const last = entries()[21]!.closest('li')!;
    expect(within(last).getByText(/continuation sheet \(C10\)/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sort by date, newest first' }));
    expect(learning().items[0]!.title).toBe('T21');
    expect(learning().items[21]!.title).toBe('T0');
  });
});
