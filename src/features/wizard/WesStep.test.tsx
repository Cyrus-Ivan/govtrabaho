import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { usePreviewUi } from '@/stores/previewUi';
import { useSession } from '@/stores/session';
import { sampleProfile } from '@/test/sampleProfile';
import '@/i18n';
import { WesStep } from './WesStep';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <a href="/work" className={className}>
      {children}
    </a>
  ),
}));

function setup(profile: Profile = sampleProfile()) {
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<WesStep />);
  return { user, wes: () => useSession.getState().profile!.wes };
}

describe('WesStep', () => {
  afterEach(() => useSession.getState().reset());

  it('points to Work experience when there are no jobs', () => {
    setup(createEmptyProfile());
    expect(screen.getByText(/Add your jobs in Work experience first/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to Work experience' })).toBeInTheDocument();
  });

  it('explains when work experience is not applicable', () => {
    const p = sampleProfile();
    p.work.na = true;
    setup(p);
    expect(screen.getByText(/marked Work experience as not applicable/)).toBeInTheDocument();
  });

  it('lists jobs from the PDS, most recent first, with their dates', () => {
    setup();
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      'Position you are applying for',
      'Your jobs',
      'Administrative Officer V',
      'Human Resource Assistant',
    ]);
    expect(
      screen.getByText('Department of Education · 1 March 2021 – Present'),
    ).toBeInTheDocument();
  });

  it('creates the WES record when a job is first included, and keeps it when left out', async () => {
    const { user, wes } = setup();
    const boxes = screen.getAllByRole('checkbox', { name: /Include this job/ });
    expect(boxes[0]).toBeChecked();
    expect(boxes[1]).not.toBeChecked();
    expect(wes().entries).toHaveLength(1);

    await user.click(boxes[1]!);
    expect(wes().entries[1]).toMatchObject({ workId: 'w2', include: true });
    await user.click(screen.getAllByLabelText('Name of office or unit')[1]!);
    await user.paste('Personnel Office');
    await user.click(screen.getAllByRole('checkbox', { name: /Include this job/ })[1]!);
    expect(wes().entries[1]).toMatchObject({ include: false, officeUnit: 'Personnel Office' });
    expect(screen.getAllByLabelText('Name of office or unit')).toHaveLength(1);
  });

  it('adds duties and accomplishments as separate bullets', async () => {
    const p = sampleProfile();
    p.wes.entries[0]!.duties = [];
    p.wes.entries[0]!.accomplishments = [];
    const { user, wes } = setup(p);
    await user.click(screen.getByRole('button', { name: 'Add a duty' }));
    expect(screen.getByLabelText('Duty 1')).toHaveFocus();
    await user.paste('Process appointments');
    await user.click(screen.getByRole('button', { name: 'Add a duty' }));
    await user.paste('Prepare reports');
    await user.click(screen.getByRole('button', { name: 'Add an accomplishment' }));
    await user.paste('Cleared the backlog');
    expect(wes().entries[0]).toMatchObject({
      duties: ['Process appointments', 'Prepare reports'],
      accomplishments: ['Cleared the backlog'],
    });
  });

  it('limits every text input', () => {
    setup();
    for (const input of screen.getAllByRole('textbox')) expect(input).toHaveAttribute('maxLength');
  });

  it('shows the missing duties right away for a saved sheet', () => {
    const p = sampleProfile();
    p.wes.entries[0]!.duties = [];
    setup(p);
    expect(screen.getByText('Add at least one duty for this job.')).toBeInTheDocument();
  });

  it('opens the preview on the Work Experience Sheet', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'See the Work Experience Sheet' }));
    expect(usePreviewUi.getState()).toMatchObject({ open: true, doc: 'wes' });
    usePreviewUi.setState({ open: false, doc: 'pds' });
  });
});
