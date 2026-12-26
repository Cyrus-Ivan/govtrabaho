/**
 * Tells other tabs of this browser that a stored document changed, so two tabs do not work on
 * different copies of it. A tab does not hear its own messages. Without BroadcastChannel (older
 * browsers) nothing is sent; `saveProfile` still refuses to overwrite another tab's changes.
 */
export type TabMessage = { type: 'changed' | 'deleted'; id: string } | { type: 'cleared' };

let channel: BroadcastChannel | null = null;

function open(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  channel ??= new BroadcastChannel('govtrabaho');
  return channel;
}

export function tellOtherTabs(message: TabMessage): void {
  open()?.postMessage(message);
}

export function onOtherTab(listener: (message: TabMessage) => void): () => void {
  const c = open();
  const handler = (e: MessageEvent<TabMessage>) => listener(e.data);
  c?.addEventListener('message', handler);
  return () => c?.removeEventListener('message', handler);
}
