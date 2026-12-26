import { isLeaving, unlessLeaving } from './leaving';

const failing = unlessLeaving(() => Promise.reject(new Error('missing')));

afterEach(() => {
  vi.useRealTimers();
  window.dispatchEvent(new Event('pageshow'));
});

it('passes a real failure on', async () => {
  await expect(failing()).rejects.toThrow('missing');
});

it('ignores downloads stopped by leaving the page', async () => {
  window.dispatchEvent(new Event('beforeunload'));
  const settled = vi.fn();
  void failing().then(settled, settled);
  await new Promise((r) => setTimeout(r, 10));
  expect(settled).not.toHaveBeenCalled();
});

it('knows when the page stayed or came back', () => {
  vi.useFakeTimers();
  window.dispatchEvent(new Event('beforeunload'));
  expect(isLeaving()).toBe(true);
  vi.advanceTimersByTime(10_001);
  expect(isLeaving()).toBe(false);
  window.dispatchEvent(new Event('beforeunload'));
  window.dispatchEvent(new Event('pageshow'));
  expect(isLeaving()).toBe(false);
});
