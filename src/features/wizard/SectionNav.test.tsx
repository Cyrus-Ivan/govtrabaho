import { render, screen } from '@testing-library/react';
import { createEmptyProfile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { SectionNav } from './SectionNav';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a href="/step">{children}</a>,
}));

describe('SectionNav', () => {
  afterEach(() => useSession.getState().reset());

  it('shows each ring’s percentage as a plain number, with the sign in its accessible name', () => {
    const profile = createEmptyProfile();
    profile.work.na = true; // The Work Experience Sheet is then complete, so "Finish" is too.
    useSession.setState({ profile, status: 'ready' });
    render(<SectionNav current="personal" />);

    const finish = screen.getByRole('progressbar', { name: /^Finish/ });
    expect(finish).toHaveTextContent(/^100$/);
    expect(finish).toHaveAttribute('aria-valuenow', '100');
    expect(finish).toHaveAccessibleName('Finish: 100% complete');
    const about = screen.getByRole('progressbar', { name: /^About you/ });
    expect(about).toHaveTextContent(/^0$/);
    expect(about).toHaveAccessibleName('About you: 0% complete');
  });
});
