import { useFileUi } from '@/stores/fileUi';
import { deliverFile } from './deliver';

const file = new File(['x'], 'PDS.pdf', { type: 'application/pdf' });
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';
const revoke = vi.fn();
const clicked = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  revoke.mockClear();
  clicked.mockClear();
  URL.createObjectURL = () => 'blob:test';
  URL.revokeObjectURL = revoke;
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(clicked);
  useFileUi.setState({ dialog: null });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('deliverFile', () => {
  it('downloads right away, and keeps the file while the browser asks for permission', async () => {
    expect(await deliverFile(file)).toBe(true);
    expect(clicked).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(60_000);
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(10 * 60_000);
    expect(revoke).toHaveBeenCalledWith('blob:test');
  });

  it('waits for a tap on an iPhone, and keeps the file for as long as that takes', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    const delivering = deliverFile(file);
    const dialog = useFileUi.getState().dialog;
    expect(dialog).toMatchObject({ kind: 'ready', file, url: 'blob:test' });
    expect(clicked).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60 * 60_000);
    expect(revoke).not.toHaveBeenCalled();
    if (dialog?.kind === 'ready') dialog.resolve(true);
    expect(await delivering).toBe(true);
    expect(useFileUi.getState().dialog).toBeNull();
  });

  it('leaves the newer of two files on screen', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    const first = deliverFile(file);
    const second = new File(['y'], 'WES.pdf');
    void deliverFile(second);
    expect(await first).toBe(false);
    expect(useFileUi.getState().dialog).toMatchObject({ kind: 'ready', file: second });
  });

  it('is cancelled when another dialog takes its place', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    const delivering = deliverFile(file);
    useFileUi.getState().show({ kind: 'save' });
    expect(await delivering).toBe(false);
    expect(useFileUi.getState().dialog).toEqual({ kind: 'save' });
  });
});
