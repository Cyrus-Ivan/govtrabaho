import { create } from 'zustand';

interface PreviewUiState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

/**
 * Whether the full-screen form preview is open. Shared so the editor's preview button and
 * File → Export (which lives in the preview) open the same overlay.
 */
export const usePreviewUi = create<PreviewUiState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

export const openPreview = () => usePreviewUi.getState().setOpen(true);
