import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { FamilyStep } from './FamilyStep';

function setup(edit: (p: Profile) => void = () => {}) {
  const profile = createEmptyProfile();
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<FamilyStep />);
  return { user, family: () => useSession.getState().profile!.family };
}

const children = () => screen.queryAllByRole('heading', { level: 3, name: /^Child \d+$/ });

describe('FamilyStep', () => {
  afterEach(() => useSession.getState().reset());

  it('limits every text input', () => {
    setup();
    for (const input of screen.getAllByRole('textbox')) expect(input).toHaveAttribute('maxLength');
  });

  it('hides spouse fields when not applicable, keeping what was typed', async () => {
    const { user, family } = setup();
    await user.type(screen.getAllByLabelText('Occupation')[0]!, 'Teacher');
    await user.click(screen.getByLabelText(/I do not have a spouse/));
    expect(screen.queryByLabelText('Occupation')).not.toBeInTheDocument();
    expect(family().spouse).toMatchObject({ na: true, occupation: 'Teacher' });
  });

  it('suggests "not applicable" for a single person', () => {
    setup((p) => void (p.personal.civilStatus = 'single'));
    expect(screen.getByText(/You chose Single/)).toBeInTheDocument();
  });

  it('warns when a married person marks spouse as not applicable', () => {
    setup((p) => {
      p.personal.civilStatus = 'married';
      p.family.spouse.na = true;
    });
    expect(screen.getByText(/You chose Married/)).toBeInTheDocument();
  });

  it('adds a child, focuses its name, and stores the entry', async () => {
    const { user, family } = setup();
    expect(screen.getByText('No children added yet.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add a child' }));
    expect(screen.getByLabelText('Full name')).toHaveFocus();
    await user.keyboard('Maria Dela Cruz');
    await user.type(screen.getAllByLabelText('Date of birth')[0]!, '01022015');
    expect(family().children.items).toEqual([
      expect.objectContaining({ fullName: 'Maria Dela Cruz', birthDate: '2015-02-01' }),
    ]);
  });

  it('puts a removed child back where it was', async () => {
    const { user, family } = setup((p) => {
      p.family.children.items = [
        { id: 'a', fullName: 'First', birthDate: '2012-01-01' },
        { id: 'b', fullName: 'Second', birthDate: '2015-01-01' },
      ];
    });
    await user.click(screen.getByRole('button', { name: 'Remove Child 1' }));
    expect(family().children.items.map((c) => c.fullName)).toEqual(['Second']);
    await user.click(screen.getByRole('button', { name: 'Undo: put Child 1 back' }));
    expect(family().children.items).toEqual([
      { id: 'a', fullName: 'First', birthDate: '2012-01-01' },
      { id: 'b', fullName: 'Second', birthDate: '2015-01-01' },
    ]);
    expect(screen.getByRole('heading', { level: 3, name: 'Child 1' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: /^Undo/ })).not.toBeInTheDocument();
  });

  it('moves, sorts and removes children, keeping keyboard focus in place', async () => {
    const { user, family } = setup((p) => {
      p.family.children.items = [
        { id: 'a', fullName: 'Younger', birthDate: '2018-01-01' },
        { id: 'b', fullName: 'Older', birthDate: '2012-01-01' },
      ];
    });
    const names = () => family().children.items.map((c) => c.fullName);

    await user.click(screen.getByRole('button', { name: 'Move Child 2 up' }));
    expect(names()).toEqual(['Older', 'Younger']);
    // The moved card is now first, so its "up" button is disabled; focus goes to "down".
    expect(screen.getByRole('button', { name: 'Move Child 1 down' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Move Child 1 down' }));
    expect(names()).toEqual(['Younger', 'Older']);
    await user.click(screen.getByRole('button', { name: 'Sort by date of birth' }));
    expect(names()).toEqual(['Older', 'Younger']);

    await user.click(screen.getByRole('button', { name: 'Remove Child 1' }));
    expect(names()).toEqual(['Younger']);
    expect(children()[0]).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Remove Child 1' }));
    expect(screen.getByRole('button', { name: 'Add a child' })).toHaveFocus();
  });

  it('notes when children no longer fit on page 1', () => {
    setup((p) => {
      p.family.children.items = Array.from({ length: 13 }, (_, i) => ({
        id: `c${i}`,
        fullName: `Child ${i}`,
        birthDate: '',
      }));
    });
    const note = screen.getByText(/room for 12 children/);
    const thirteenth = children()[12]!.closest('li')!;
    expect(within(thirteenth).getByText(/room for 12 children/)).toBe(note);
  });

  it('asks for the mother’s maiden name without a name extension', () => {
    setup();
    expect(screen.getAllByLabelText(/Name extension/)).toHaveLength(2); // spouse and father
  });
});
