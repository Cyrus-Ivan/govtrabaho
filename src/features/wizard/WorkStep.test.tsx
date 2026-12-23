import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PdsVersionId } from '@/forms/versions';
import { emptyWork } from '@/forms/work';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { WorkStep } from './WorkStep';

function setup(edit: (p: Profile) => void = () => {}, version: PdsVersionId = 'pds-2026') {
  const profile = createEmptyProfile();
  profile.meta.pdsVersion = version;
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<WorkStep />);
  return { user, work: () => useSession.getState().profile!.work };
}

const oneJob = (p: Profile) => void (p.work.items = [emptyWork('a')]);
const textInputs = () =>
  document.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="date"])');

describe('WorkStep', () => {
  afterEach(() => useSession.getState().reset());

  it('limits every text input', () => {
    setup(oneJob);
    expect(textInputs()).toHaveLength(7);
    for (const input of textInputs()) expect(input).toHaveAttribute('maxLength');
    expect(screen.getByLabelText('Salary/job/pay grade and step')).toHaveAttribute(
      'maxLength',
      '10',
    );
  });

  it('adds a job, focuses its start date, and stores the entry', async () => {
    const { user, work } = setup();
    expect(screen.getByText('No jobs added yet.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add a job' }));
    expect(screen.getByLabelText('From')).toHaveFocus();
    await user.keyboard('06012020');
    await user.click(screen.getByLabelText('Position title'));
    await user.paste('Administrative Officer II');
    await user.click(screen.getByLabelText('Department, agency, office or company'));
    await user.paste('DepEd');
    await user.click(screen.getByRole('radio', { name: 'Yes' }));
    expect(work().items).toEqual([
      expect.objectContaining({
        from: '2020-01-06',
        positionTitle: 'Administrative Officer II',
        agency: 'DepEd',
        governmentService: true,
      }),
    ]);
    await user.tab();
    expect(await screen.findByText(/Do not abbreviate. Write in full: DepEd/)).toBeInTheDocument();
  });

  it('takes a salary with separators and shows it formatted', async () => {
    const { user, work } = setup(oneJob);
    const salary = screen.getByLabelText('Monthly salary');
    await user.type(salary, '21877');
    expect(work().items[0]!.monthlySalary).toBe(21877);
    await user.tab();
    expect(salary).toHaveValue('21,877.00');
    await user.clear(salary);
    await user.type(salary, '1,234,567.5');
    expect(work().items[0]!.monthlySalary).toBe(1234567.5);
  });

  it('flags a salary grade not in the 00-0 format', async () => {
    const { user } = setup(oneJob);
    await user.type(screen.getByLabelText('Salary/job/pay grade and step'), '1-1');
    await user.tab();
    expect(await screen.findByText(/Use the format 00-0/)).toBeInTheDocument();
  });

  it('hides the end date while currently working here, keeping it', async () => {
    const { user, work } = setup((p) => {
      p.work.items = [{ ...emptyWork('a'), to: '2024-01-01' }];
    });
    await user.click(screen.getByLabelText(/Currently working here/));
    expect(screen.queryByLabelText('To')).not.toBeInTheDocument();
    expect(work().items[0]).toMatchObject({ present: true, to: '2024-01-01' });
  });

  it('hides salary fields for the 2025 form but keeps their data', () => {
    setup((p) => {
      p.work.items = [{ ...emptyWork('a'), monthlySalary: 21877, salaryGradeStep: '11-1' }];
    }, 'pds-2025');
    expect(screen.queryByLabelText('Monthly salary')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Salary/job/pay grade and step')).not.toBeInTheDocument();
    expect(screen.getByText(/2025 form has no monthly salary/)).toBeInTheDocument();
    expect(useSession.getState().profile!.work.items[0]).toMatchObject({
      monthlySalary: 21877,
      salaryGradeStep: '11-1',
    });
  });

  it('hides the list when not applicable, keeping the entries', async () => {
    const { user, work } = setup(oneJob);
    await user.click(screen.getByLabelText(/I have no work experience/));
    expect(screen.queryByLabelText('Position title')).not.toBeInTheDocument();
    expect(work()).toMatchObject({ na: true, items: [{ id: 'a' }] });
  });

  it('sorts jobs newest first', async () => {
    const { user, work } = setup((p) => {
      p.work.items = [
        { ...emptyWork('old'), from: '2010-01-01', to: '2012-01-01' },
        { ...emptyWork('now'), from: '2020-01-01', present: true },
      ];
    });
    await user.click(screen.getByRole('button', { name: 'Sort by date (newest first)' }));
    expect(work().items.map((w) => w.id)).toEqual(['now', 'old']);
  });

  it('notes when jobs no longer fit on page 2', () => {
    setup((p) => {
      p.work.items = Array.from({ length: 29 }, (_, i) => emptyWork(`w${i}`));
    });
    const last = screen.getAllByRole('heading', { level: 3 })[28]!.closest('li')!;
    expect(within(last).getByText(/room for 28 jobs/)).toBeInTheDocument();
  });
});
