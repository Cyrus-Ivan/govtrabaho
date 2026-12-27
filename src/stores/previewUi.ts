import { create } from 'zustand';

/** The forms the preview can show: the PDS (with continuation sheets) or its attachment. */
export type PreviewDoc = 'pds' | 'wes';

interface PreviewUiState {
  open: boolean;
  doc: PreviewDoc;
  setOpen: (open: boolean) => void;
  setDoc: (doc: PreviewDoc) => void;
}

/**
 * Whether the full-screen form preview is open, and on which form. Shared so the editor's preview
 * button and File → Export (which lives in the preview) open the same overlay.
 */
export const usePreviewUi = create<PreviewUiState>((set) => ({
  open: false,
  doc: 'pds',
  setOpen: (open) => set({ open }),
  setDoc: (doc) => set({ doc }),
}));

export const openPreview = (doc: PreviewDoc = 'pds') => usePreviewUi.setState({ open: true, doc });
