import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createEmptyProfile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { EducationStep } from './EducationStep';

function setup() {
  useSession.setState({ profile: createEmptyProfile(), status: 'ready' });
  const user = userEvent.setup();
  render(<EducationStep />);
  return { user, education: () => useSession.getState().profile!.education };
}
const section = (name: string) => screen.getByRole('region', { name });

describe('EducationStep', () => {
  afterEach(() => useSession.getState().reset());

  it('shows the five levels, each empty', () => {
    setup();
    for (const level of [
      'Elementary',
      'Secondary',
      'Vocational / trade course',
      'College',
      'Graduate studies',
    ])
      expect(section(level)).toBeInTheDocument();
    expect(
      within(section('Elementary')).getByText('Add the school you attended.'),
    ).toBeInTheDocument();
    expect(within(section('College')).getByText(/N\/A will be printed/)).toBeInTheDocument();
  });

  it('adds a school to a level and stores complete years only', async () => {
    const { user, education } = setup();
    await user.click(within(section('Elementary')).getByRole('button', { name: 'Add elementary' }));
    expect(screen.getByLabelText('Name of school')).toHaveFocus();
    await user.keyboard('Rizal Elementary School');
    const from = screen.getByLabelText('Attended from (year)');
    await user.type(from, '199');
    expect(education()[0]!.fromYear).toBe('');
    await user.type(from, '6x');
    expect(from).toHaveValue('1996');
    expect(education()[0]).toMatchObject({
      level: 'elementary',
      school: 'Rizal Elementary School',
      fromYear: '1996',
    });
  });

  it('offers the official wording for basic education', async () => {
    const { user } = setup();
    await user.click(within(section('Secondary')).getByRole('button', { name: 'Add secondary' }));
    const degree = screen.getByLabelText('Basic education, degree or course');
    const list = document.getElementById(degree.getAttribute('list')!)!;
    expect([...list.querySelectorAll('option')].map((o) => o.value)).toEqual([
      'HIGH SCHOOL',
      'JUNIOR HIGH SCHOOL',
      'SENIOR HIGH SCHOOL',
    ]);
  });

  it('warns, without an error, when a school has no outcome', async () => {
    const { user } = setup();
    await user.click(within(section('College')).getByRole('button', { name: 'Add college' }));
    await user.keyboard('University of the Philippines');
    const graduated = screen.getByLabelText('Year graduated');
    await user.click(graduated);
    await user.tab();
    const note = screen.getByText(/Add the year you graduated/);
    expect(note).toHaveClass('text-warning-text');
    expect(graduated).not.toHaveAttribute('aria-invalid');
  });

  it('limits every text input', async () => {
    const { user } = setup();
    await user.click(within(section('College')).getByRole('button', { name: 'Add college' }));
    for (const input of screen.getAllByRole('textbox')) expect(input).toHaveAttribute('maxLength');
  });
});
