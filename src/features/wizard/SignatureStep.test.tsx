import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GovTrabahoDB, setDb } from '@/lib/db';
import { getAssets, putAsset } from '@/lib/profiles';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import { withNodeBlob } from '@/test/nodeBlob';
import '@/i18n';
import { SignatureStep } from './SignatureStep';

withNodeBlob();

function setup(edit: (p: Profile) => void = () => {}) {
  const profile = createEmptyProfile();
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup({ applyAccept: false });
  render(<SignatureStep />);
  return { user, profile, declaration: () => useSession.getState().profile!.declaration };
}

describe('SignatureStep', () => {
  beforeAll(() => {
    // jsdom has no canvas; the pad simply draws nothing.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    URL.createObjectURL ??= () => 'blob:test';
    URL.revokeObjectURL ??= () => {};
  });
  beforeEach(() => setDb(new GovTrabahoDB(`test-${crypto.randomUUID()}`)));
  afterEach(() => useSession.getState().reset());

  it('shows the version’s photo size and signature rules', () => {
    setup();
    expect(screen.getByText(/4\.5 cm × 3\.5 cm/)).toBeInTheDocument();
    expect(screen.getByText(/2026 form accepts an e-signature/)).toBeInTheDocument();
  });

  it('tells 2017 users about 3.5 × 4.5 cm and the wet signature', () => {
    setup((p) => (p.meta.pdsVersion = 'pds-2017'));
    expect(screen.getByText(/3\.5 cm × 4\.5 cm \(passport size\)/)).toBeInTheDocument();
    expect(screen.getByText(/expects a wet signature/)).toBeInTheDocument();
  });

  it('falls back to the camera file input when there is no live camera', () => {
    setup();
    // jsdom has no getUserMedia.
    expect(screen.getByRole('button', { name: 'Take a photo' })).toBeInTheDocument();
    const inputs = [...document.querySelectorAll<HTMLInputElement>('input[type=file]')];
    expect(inputs.some((i) => i.getAttribute('capture') === 'user')).toBe(true);
    for (const input of inputs) expect(input.accept).toBe('image/jpeg,image/png,image/webp');
  });

  it('refuses files that are not JPEG, PNG or WebP', async () => {
    const { user } = setup();
    const input = document.querySelector<HTMLInputElement>('input[type=file]')!;
    await user.upload(input, new File(['gif'], 'x.gif', { type: 'image/gif' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a JPEG, PNG or WebP image.');
  });

  it('opens the crop frame for a picked photo, operable by keyboard, and can cancel', async () => {
    const { user } = setup();
    const input = document.querySelector<HTMLInputElement>('input[type=file]')!;
    await user.upload(input, new File(['jpg'], 'me.jpg', { type: 'image/jpeg' }));
    const frame = screen.getByRole('group', { name: /Photo crop frame/ });
    expect(frame).toHaveAttribute('tabIndex', '0');
    expect(screen.getByRole('slider', { name: 'Zoom' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('group', { name: /Photo crop frame/ })).not.toBeInTheDocument();
  });

  it('removes a saved photo, deleting the stored image, and announces it', async () => {
    const { user, profile, declaration } = setup((p) => {
      p.declaration.photoAssetId = 'photo-1';
      p.declaration.signatureAssetId = 'sig-1';
    });
    await putAsset(profile.id, 'photo-1', new Blob(['x'], { type: 'image/jpeg' }));
    await putAsset(profile.id, 'sig-1', new Blob(['y'], { type: 'image/png' }));

    expect(screen.getByRole('button', { name: 'Replace signature' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove photo' }));
    await waitFor(() => expect(declaration().photoAssetId).toBeNull());
    await waitFor(async () => expect(Object.keys(await getAssets(profile.id))).toEqual(['sig-1']));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Photo removed.'));
    expect(screen.queryByRole('button', { name: 'Remove photo' })).not.toBeInTheDocument();
  });

  it('offers a pad with save, undo and clear, plus an upload alternative', async () => {
    const { user } = setup((p) => (p.declaration.signatureAssetId = 'sig-1'));
    await user.click(screen.getByRole('button', { name: 'Replace signature' }));
    expect(screen.getByRole('img', { name: 'Signature pad' })).toBeInTheDocument();
    for (const name of ['Save signature', 'Undo', 'Clear'])
      expect(screen.getByRole('button', { name })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Upload a picture of your signature' }),
    ).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: 'Remove signature' })).toBeInTheDocument();
  });
});
