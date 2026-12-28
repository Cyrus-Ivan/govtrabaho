import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { OtherStep } from './OtherStep';

function setup(edit: (p: Profile) => void = () => {}) {
  const profile = createEmptyProfile();
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<OtherStep />);
  return { user, other: () => useSession.getState().profile!.other };
}
const section = (name: RegExp) => screen.getByRole('region', { name });

describe('OtherStep', () => {
  afterEach(() => useSession.getState().reset());

  it('shows the three lists, each empty', () => {
    setup();
    for (const [name, empty] of [
      [/^31\. Special skills/, 'No skills or hobbies added.'],
      [/^32\. Non-academic/, 'No recognitions added.'],
      [/^33\. Membership/, 'No memberships added.'],
    ] as const)
      expect(within(section(name)).getByText(empty)).toBeInTheDocument();
  });

  it('adds items as plain strings and focuses the new field', async () => {
    const { user, other } = setup();
    await user.click(screen.getByRole('button', { name: 'Add a skill or hobby' }));
    expect(screen.getByLabelText('Skill or hobby 1')).toHaveFocus();
    await user.paste('Public speaking');
    await user.click(screen.getByRole('button', { name: 'Add a membership' }));
    await user.paste('Philippine Association of Social Workers');
    expect(other()).toMatchObject({
      skills: ['Public speaking'],
      distinctions: [],
      memberships: ['Philippine Association of Social Workers'],
    });
  });

  it('limits every text input', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add a skill or hobby' }));
    await user.click(screen.getByRole('button', { name: 'Add a recognition' }));
    await user.click(screen.getByRole('button', { name: 'Add a membership' }));
    const inputs = screen.getAllByRole('textbox');
    expect(inputs).toHaveLength(3);
    for (const input of inputs) expect(input).toHaveAttribute('maxLength');
  });

  it('hides a list marked not applicable and keeps its items', async () => {
    const { user, other } = setup((p) => void (p.other.memberships = ['Chess Club']));
    const box = screen.getByRole('checkbox', { name: /I have no memberships/ });
    await user.click(box);
    expect(other().na).toEqual({ skills: false, distinctions: false, memberships: true });
    expect(screen.queryByRole('button', { name: 'Add a membership' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Add a recognition' })).toBeInTheDocument();
    await user.click(box);
    expect(screen.getByLabelText('Membership 1')).toHaveValue('Chess Club');
  });

  it('puts a removed item back', async () => {
    const { user, other } = setup((p) => void (p.other.skills = ['Guitar', 'Chess']));
    await user.click(screen.getByRole('button', { name: 'Remove Skill or hobby 1' }));
    expect(other().skills).toEqual(['Chess']);
    await user.click(screen.getByRole('button', { name: /^Undo/ }));
    expect(other().skills).toEqual(['Guitar', 'Chess']);
    expect(screen.getByLabelText('Skill or hobby 1')).toHaveValue('Guitar');
  });

  it('moves and removes items, keeping each field’s text and focus', async () => {
    const { user, other } = setup((p) => void (p.other.skills = ['Guitar', 'Chess', 'Baking']));
    await user.click(screen.getByRole('button', { name: 'Move Skill or hobby 3 up' }));
    expect(other().skills).toEqual(['Guitar', 'Baking', 'Chess']);
    expect(screen.getByRole('button', { name: 'Move Skill or hobby 2 up' })).toHaveFocus();
    expect(screen.getByLabelText('Skill or hobby 2')).toHaveValue('Baking');

    await user.click(screen.getByRole('button', { name: 'Remove Skill or hobby 1' }));
    expect(other().skills).toEqual(['Baking', 'Chess']);
    await user.type(screen.getByLabelText('Skill or hobby 2'), ' club');
    expect(other().skills).toEqual(['Baking', 'Chess club']);
  });

  it('follows outside changes to the lists', () => {
    setup((p) => void (p.other.memberships = ['A']));
    act(() => useSession.getState().update((p) => void (p.other.memberships = ['A', 'B'])));
    expect(screen.getByLabelText('Membership 2')).toHaveValue('B');
  });

  it('warns about abbreviations in memberships and duplicates', () => {
    setup((p) => void (p.other.memberships = ['GSIS', 'GSIS']));
    expect(screen.getByText(/GSIS → Government Service Insurance System/)).toBeInTheDocument();
    expect(screen.getByText('You already listed this.')).toBeInTheDocument();
  });

  it('notes the continuation sheet after 7 items', () => {
    setup((p) => void (p.other.distinctions = Array.from({ length: 8 }, (_, i) => `Award ${i}`)));
    const eighth = screen.getByRole('heading', { level: 3, name: 'Recognition 8' }).closest('li')!;
    expect(within(eighth).getByText(/continuation sheet \(C11\)/)).toBeInTheDocument();
  });
});
