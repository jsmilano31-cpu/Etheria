import { create } from "zustand";

export type SaveSyncStatus = "idle" | "saving" | "saved" | "error";

export interface SaveStoreState {
  status: SaveSyncStatus;
  lastSavedAt: string | null;
  errorMessage: string | null;
  hasExistingSave: boolean;

  setSaveStatus: (status: SaveSyncStatus, errorMessage?: string | null) => void;
  setLastSavedAt: (iso: string | null) => void;
  setHasExistingSave: (exists: boolean) => void;
}

export const useSaveStore = create<SaveStoreState>((set) => ({
  status: "idle",
  lastSavedAt: null,
  errorMessage: null,
  hasExistingSave: false,

  setSaveStatus: (status, errorMessage = null) => set({ status, errorMessage }),
  setLastSavedAt: (lastSavedAt) => set({ lastSavedAt }),
  setHasExistingSave: (hasExistingSave) => set({ hasExistingSave }),
}));
