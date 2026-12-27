import { useSession } from '@/stores/session';
import { reloadForNewVersion } from './recovery';

describe('reloadForNewVersion', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => useSession.getState().reset());

  it('saves first, then reloads, but only once in a while', async () => {
    const order: string[] = [];
    useSession.setState({ flush: async () => void order.push('saved') });
    await reloadForNewVersion(() => order.push('reload'));
    await reloadForNewVersion(() => order.push('reload'));
    expect(order).toEqual(['saved', 'reload']);
  });

  it('does not reload over edits that could not be saved', async () => {
    const reload = vi.fn();
    useSession.setState({ flush: async () => useSession.setState({ saveState: 'error' }) });
    await reloadForNewVersion(reload);
    expect(reload).not.toHaveBeenCalled();
  });

  it('does not reload when the visitor is leaving', async () => {
    const reload = vi.fn();
    window.dispatchEvent(new Event('beforeunload'));
    await reloadForNewVersion(reload);
    window.dispatchEvent(new Event('pageshow'));
    expect(reload).not.toHaveBeenCalled();
  });
});
