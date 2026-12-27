import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createEmptyProfile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { FileStatus } from './FileStatus';

const file = { name: 'My PDS.govtrabaho', profileUpdatedAt: '', encrypted: false };

describe('FileStatus', () => {
  afterEach(() => useSession.getState().reset());

  it('shows whether there is a backup, with the explanation as its description', () => {
    useSession.setState({ profile: createEmptyProfile(), status: 'ready', file: null });
    render(<FileStatus />);
    const button = screen.getByTestId('file-status');
    expect(button).toHaveAccessibleName('No backup yet');
    expect(button).toHaveAccessibleDescription(/only in this browser/);

    act(() => useSession.setState({ file, fileDirty: false }));
    expect(button).toHaveAccessibleName('Backed up');
    expect(button).toHaveAccessibleDescription(/Backed up in My PDS\.govtrabaho/);

    act(() => useSession.setState({ fileDirty: true }));
    expect(button).toHaveAccessibleName('Backup is old');
    expect(button).toHaveAccessibleDescription(
      /My PDS\.govtrabaho does not have your latest changes/,
    );
  });

  it('shows the explanation on keyboard focus and hides it with Escape', async () => {
    useSession.setState({ profile: createEmptyProfile(), status: 'ready', file: null });
    const user = userEvent.setup();
    render(<FileStatus />);
    const tip = screen.getByRole('tooltip', { hidden: true });
    expect(tip).toHaveClass('invisible');
    await user.tab();
    expect(tip).toHaveClass('visible');
    await user.keyboard('{Escape}');
    expect(tip).toHaveClass('invisible');
  });
});
