import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { usePreviewUi } from '@/stores/previewUi';
import { useSession } from '@/stores/session';
import { sampleProfile } from '@/test/sampleProfile';
import '@/i18n';
import { ReviewStep } from './ReviewStep';

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => () => Promise.resolve(),
  Link: ({
    children,
    params,
    className,
  }: {
    children: React.ReactNode;
    params: { step: string };
    className?: string;
  }) => (
    <a href={`/${params.step}`} className={className}>
      {children}
    </a>
  ),
}));

function setup(profile: Profile) {
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<ReviewStep />);
  return { user };
}

/** A profile with nothing left to fill in. */
function complete() {
  const p = sampleProfile();
  p.declaration.photoAssetId = 'photo';
  p.declaration.signatureAssetId = 'sig';
  p.education = p.education.map((e) => ({
    ...e,
    degree: 'Primary Education',
    yearGraduated: '2003',
  }));
  return p;
}

describe('ReviewStep', () => {
  afterEach(() => useSession.getState().reset());

  it('says so when nothing is wrong', () => {
    setup(complete());
    expect(screen.getByText('Your PDS looks complete')).toBeInTheDocument();
    expect(screen.queryByText('Fix these before you submit')).not.toBeInTheDocument();
  });

  it('puts jobs in the order the form asks for with one tap', async () => {
    const p = complete();
    p.work.items = [...p.work.items].reverse();
    const { user } = setup(p);
    expect(screen.getByText('The form asks for your most recent job first.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sort by date (newest first)' }));
    expect(screen.queryByText('The form asks for your most recent job first.')).toBeNull();
    expect(useSession.getState().profile!.work.items[0]!.present).toBe(true);
  });

  it('lists the parts not filled in, with links', () => {
    setup(createEmptyProfile());
    const section = screen.getByRole('region', { name: 'Parts not filled in yet' });
    expect(within(section).getByRole('link', { name: 'Family Background' })).toHaveAttribute(
      'href',
      '/family',
    );
    expect(screen.queryByText('Your PDS looks complete')).not.toBeInTheDocument();
  });

  it('groups errors by section, with a link to fix them', () => {
    const p = complete();
    p.wes.entries[0]!.duties = [];
    p.work.items[0]!.positionTitle = '';
    setup(p);
    const errors = screen.getByRole('region', { name: /Fix these before you submit/ });
    expect(within(errors).getByText('Add at least one duty for this job.')).toBeInTheDocument();
    expect(
      within(errors).getByRole('link', { name: 'Go to Work Experience Sheet' }),
    ).toHaveAttribute('href', '/wes');
    expect(within(errors).getByRole('link', { name: /^Go to Work Experience$/ })).toHaveAttribute(
      'href',
      '/work',
    );
  });

  it('sends problems with the government ID and date to their section', () => {
    const p = complete();
    p.declaration.dateAccomplished = '2999-01-01';
    setup(p);
    expect(screen.getAllByRole('link', { name: /Go to References and ID/ })[0]).toHaveAttribute(
      'href',
      '/references',
    );
  });

  it('shows warnings apart from errors', () => {
    const p = complete();
    p.wes.entries[0]!.officeUnit = '';
    setup(p);
    expect(screen.getByRole('region', { name: /Worth checking/ })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /Fix these/ })).not.toBeInTheDocument();
  });

  it('states what the chosen version requires', () => {
    setup(complete());
    expect(
      screen.getByText(/requires this version to be accomplished in MS Excel/),
    ).toBeInTheDocument();
    useSession.getState().update((p) => void (p.meta.pdsVersion = 'pds-2017'));
    expect(screen.queryByText(/MS Excel format/)).toBeInTheDocument();
  });

  it('sets the letters the PDS is printed in', async () => {
    const { user } = setup(complete());
    const group = screen.getByRole('group', { name: 'Letters on the PDS' });
    expect(within(group).getByRole('radio', { name: 'ALL CAPITALS' })).toBeChecked();
    await user.click(within(group).getByRole('radio', { name: 'As typed' }));
    expect(within(group).getByRole('radio', { name: 'As typed' })).toBeChecked();
    expect(useSession.getState().profile!.meta.uppercase).toBe(false);
  });

  it('opens either form in the preview', async () => {
    const { user } = setup(complete());
    await user.click(screen.getByRole('button', { name: 'Open the Work Experience Sheet' }));
    expect(usePreviewUi.getState()).toMatchObject({ open: true, doc: 'wes' });
    await user.click(screen.getByRole('button', { name: 'Open the PDS' }));
    expect(usePreviewUi.getState()).toMatchObject({ open: true, doc: 'pds' });
    usePreviewUi.setState({ open: false, doc: 'pds' });
  });
});
