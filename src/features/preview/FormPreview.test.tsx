import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PdsVersionId } from '@/forms/versions';
import { createEmptyProfile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { FormPreview } from './FormPreview';

// jsdom has no layout: give the preview panel a width.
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
  const view = render(<FormPreview />);
  return { user, container: view.container };
}

const value = (container: HTMLElement, ref: string) =>
  container.querySelector(`[data-value="${ref}"]`)?.textContent;

describe('FormPreview', () => {
  afterEach(() => useSession.getState().reset());

  it('draws page 1 of the official form with the answers filled in', async () => {
    const { container } = setup();
    const page = await screen.findByRole('img', {
      name: /Page 1 of 4 of CS Form No\. 212, Revised 2026/,
    });
    expect(page).toHaveTextContent('PERSONAL DATA SHEET');
    expect(value(container, 'D10:N10')).toBe('Dela Cruz');
    expect(value(container, 'D13:F14')).toBe('07/03/1990');
    expect(container.querySelector('[data-checked="Male"]')).not.toBeNull();
  });

  it('switches pages', async () => {
    const { user } = setup();
    await screen.findByRole('img', { name: /Page 1 of 4/ });
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByRole('img', { name: /Page 2 of 4/ })).toHaveTextContent(
      'IV. CIVIL SERVICE ELIGIBILITY',
    );
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  }, 15_000);

  it('uses the 2017 form and its date order', async () => {
    const { container } = setup('pds-2017');
    await screen.findByRole('img', { name: /Revised 2017/ });
    expect(value(container, 'D13:F14')).toBe('03/07/1990');
  });

  it('shows a page’s notes under that page', async () => {
    const profile = createEmptyProfile();
    profile.eligibility.items = Array.from({ length: 8 }, (_, i) => ({
      id: `e${i}`,
      name: `Eligibility ${i + 1}`,
      rating: '',
      examDate: '',
      examPlace: '',
      licenseNumber: '',
      validUntil: '',
    }));
    useSession.setState({ profile, status: 'ready' });
    const user = userEvent.setup();
    render(<FormPreview />);
    await screen.findByRole('img', { name: /Page 1 of 4/ });
    expect(screen.queryByText(/8 eligibilities/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText(/You listed 8 eligibilities/)).toBeInTheDocument();
  });

  it('shows each note under the page it is about', async () => {
    const { user } = setup();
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
    await screen.findByRole('img', { name: /Page 1 of 4/ });
    const note = /You listed 8 voluntary work entries/;
    expect(screen.queryByText(note)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText(note)).toBeInTheDocument();
  }, 15_000);

  it('zooms in and back to fit', async () => {
    const { user } = setup();
    await screen.findByRole('img', { name: /Page 1 of 4/ });
    const page = screen.getByTestId('preview-page');
    const fitWidth = parseFloat(page.style.width);
    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(parseFloat(page.style.width)).toBeCloseTo(fitWidth * 1.25);
    await user.click(screen.getByRole('button', { name: 'Fit to width' }));
    expect(parseFloat(page.style.width)).toBeCloseTo(fitWidth);
  });
});
