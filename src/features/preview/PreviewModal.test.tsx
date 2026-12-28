import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PdsVersionId } from '@/forms/versions';
import { createEmptyProfile } from '@/model/profile';
import { usePreviewUi } from '@/stores/previewUi';
import { useSession } from '@/stores/session';
import '@/i18n';
import { PreviewModal } from './PreviewModal';

const navigate = vi.fn();
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }));

// jsdom has no layout: give the preview a width.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => 600,
  });
});
afterAll(() => {
  delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
});

function setup(version: PdsVersionId = 'pds-2026') {
  const profile = createEmptyProfile();
  profile.meta.pdsVersion = version;
  profile.personal.name.surname = 'Dela Cruz';
  profile.personal.birthDate = '1990-03-07';
  profile.personal.sexAtBirth = 'male';
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  const onOpenChange = vi.fn();
  render(<PreviewModal open onOpenChange={onOpenChange} />);
  return { user, onOpenChange };
}

const page = (n: number) => screen.findByRole('img', { name: new RegExp(`^Page ${n} of \\d`) });
const value = (el: HTMLElement, ref: string) =>
  el.querySelector(`[data-value="${ref}"]`)?.textContent;

describe('PreviewModal', () => {
  afterEach(() => {
    useSession.getState().reset();
    usePreviewUi.setState({ open: false, doc: 'pds' });
    navigate.mockReset();
  });

  it('shows every page of the official form with the answers filled in', async () => {
    setup();
    const dialog = await screen.findByRole('dialog', { name: /Form preview/ });
    const first = await page(1);
    expect(first).toHaveAccessibleName(/Page 1 of 4 of CS Form No\. 212, Revised 2026/);
    expect(first).toHaveTextContent('PERSONAL DATA SHEET');
    expect(value(first, 'D10:N10')).toBe('DELA CRUZ');
    expect(value(first, 'D13:F14')).toBe('07/03/1990');
    expect(first.querySelector('[data-checked="Male"]')).not.toBeNull();
    expect(await page(2)).toHaveTextContent('IV. CIVIL SERVICE ELIGIBILITY');
    expect(within(dialog).getAllByTestId('preview-page')).toHaveLength(4);
  }, 15_000);

  it('uses the 2017 form and its date order', async () => {
    setup('pds-2017');
    const first = await screen.findByRole('img', { name: /Page 1 of 4 .*Revised 2017/ });
    expect(value(first, 'D13:F14')).toBe('03/07/1990');
  });

  it('shows each note under the page it is about', async () => {
    setup();
    useSession.getState().update((p) => {
      p.voluntary.items = Array.from({ length: 8 }, (_, i) => ({
        id: `v${i}`,
        organization: `Org ${i}`,
        from: '',
        to: '',
        hours: null,
        position: '',
      }));
    });
    const third = await page(3);
    const note = await screen.findByText(/You listed 8 voluntary work entries/);
    expect(third.parentElement).toContainElement(note);
  }, 15_000);

  it('adds continuation sheets as pages of their own', async () => {
    setup();
    useSession.getState().update((p) => {
      p.voluntary.items = Array.from({ length: 8 }, (_, i) => ({
        id: `v${i}`,
        organization: `Org ${i}`,
        from: '',
        to: '',
        hours: null,
        position: '',
      }));
    });
    const fifth = await page(5);
    expect(fifth).toHaveAccessibleName(/^Page 5 of 5/);
    expect(value(fifth, 'A6:D6')).toBe('ORG 7');
  }, 15_000);

  it('switches between the PDS and the Work Experience Sheet', async () => {
    const { user } = setup();
    expect(await page(1)).toHaveAccessibleName(/CS Form No\. 212/);
    const wes = screen.getByRole('button', { name: 'Work Experience Sheet' });
    await user.click(wes);
    expect(wes).toHaveAttribute('aria-pressed', 'true');
    const sheet = await screen.findByRole('img', { name: /^Page 1 of 1 of Work Experience Sheet/ });
    expect(sheet).toHaveTextContent('WORK EXPERIENCE SHEET');
    expect(screen.getByText(/WES 2025/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Export' }));
    expect(await screen.findByRole('menuitem', { name: /Word document/ })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Excel.*For submission/ })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'PDS' }));
    expect(await page(1)).toHaveAccessibleName(/CS Form No\. 212/);
    await user.click(screen.getByRole('button', { name: 'Export' }));
    expect(await screen.findByRole('menuitem', { name: /Excel/ })).toBeInTheDocument();
  }, 15_000);

  it('zooms with the buttons and with double-click', async () => {
    const { user } = setup();
    const first = await page(1);
    const fitWidth = parseFloat(first.style.width);
    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(parseFloat(first.style.width)).toBeCloseTo(fitWidth * 1.25);
    expect(screen.getByTestId('preview-zoom')).toHaveTextContent('125%');
    await user.click(screen.getByRole('button', { name: 'Fit to width' }));
    expect(parseFloat(first.style.width)).toBeCloseTo(fitWidth);

    await user.dblClick(first);
    expect(screen.getByTestId('preview-zoom')).toHaveTextContent('200%');
    await user.dblClick(first);
    expect(screen.getByTestId('preview-zoom')).toHaveTextContent('100%');
  });

  it('prints in capital letters, or as typed when chosen', async () => {
    const { user } = setup();
    expect(value(await page(1), 'D10:N10')).toBe('DELA CRUZ');
    await user.click(screen.getByRole('button', { name: 'Letters on the PDS: ALL CAPITALS' }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'As typed' }));
    expect(value(await page(1), 'D10:N10')).toBe('Dela Cruz');
    expect(useSession.getState().profile!.meta.uppercase).toBe(false);
    // The Work Experience Sheet has no such choice.
    await user.click(screen.getByRole('button', { name: 'Work Experience Sheet' }));
    expect(screen.queryByRole('button', { name: /^Letters on the PDS/ })).toBeNull();
  }, 15_000);

  it('follows the paper size', async () => {
    setup();
    const first = await page(1);
    const ratio = () => parseFloat(first.style.height) / parseFloat(first.style.width);
    expect(ratio()).toBeCloseTo(13 / 8.5, 2);
    useSession.getState().setPaperSize({ preset: 'a4' });
    await screen.findByText(/PDS 2026 · A4/);
    expect(ratio()).toBeCloseTo(297 / 210, 2);
  });

  it('points out empty parts, links to them, and still allows printing', async () => {
    const { user, onOpenChange } = setup();
    await page(1);
    expect(screen.getByText(/11 of 11 parts are not filled in yet/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show' }));
    await user.click(screen.getByRole('button', { name: 'Family Background' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(navigate).toHaveBeenCalledWith(
      expect.objectContaining({ params: expect.objectContaining({ step: 'family' }) }),
    );

    await user.click(screen.getByRole('button', { name: 'Print' }));
    const confirm = await screen.findByRole('dialog', { name: 'Some parts are not filled in yet' });
    expect(within(confirm).getByRole('button', { name: 'Print anyway' })).toBeEnabled();
    await user.click(within(confirm).getByRole('button', { name: 'Go back' }));
    expect(
      screen.queryByRole('dialog', { name: 'Some parts are not filled in yet' }),
    ).not.toBeInTheDocument();
  }, 15_000);
});
