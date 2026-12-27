/**
 * jsdom's Blob does not survive fake-indexeddb's structured clone (browsers store Blobs
 * natively), so tests that store images in IndexedDB swap in Node's Blob, which does.
 */
export function withNodeBlob() {
  beforeAll(async () => {
    const specifier: string = 'node:buffer';
    const { Blob: NodeBlob } = (await import(/* @vite-ignore */ specifier)) as {
      Blob: typeof Blob;
    };
    vi.stubGlobal('Blob', NodeBlob);
  });
  afterAll(() => vi.unstubAllGlobals());
}
