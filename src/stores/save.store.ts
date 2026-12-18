import { create } from "zustand";

export type SaveSyncStatus = "idle" | "saving" | "saved" | "queued" | "error";

export interface SaveStoreState {
  status: SaveSyncStatus;
  storageMode: "local" | "cloud";
  lastSavedAt: string | null;
  errorMessage: string | null;
  hasExistingSave: boolean;
  pendingRetries: number;
  userEmail: string | null;
  userId: string | null;

  setSaveStatus: (status: SaveSyncStatus, errorMessage?: string | null) => void;
  setLastSavedAt: (iso: string | null) => void;
  setStorageMode: (mode: "local" | "cloud") => void;
  setHasExistingSave: (exists: boolean) => void;
  setPendingRetries: (count: number) => void;
  setAuthUser: (user: { id: string; email: string | null } | null) => void;
}

export const useSaveStore = create<SaveStoreState>((set) => ({
  status: "idle",
  storageMode: "local",
  lastSavedAt: null,
  errorMessage: null,
  hasExistingSave: false,
  pendingRetries: 0,
  userEmail: null,
  userId: null,

  setSaveStatus: (status, errorMessage = null) => set({ status, errorMessage }),
  setLastSavedAt: (lastSavedAt) => set({ lastSavedAt }),
  setStorageMode: (storageMode) => set({ storageMode }),
  setHasExistingSave: (hasExistingSave) => set({ hasExistingSave }),
  setPendingRetries: (pendingRetries) => set({ pendingRetries }),
  setAuthUser: (user) =>
    set({
      userId: user?.id ?? null,
      userEmail: user?.email ?? null,
      storageMode: user ? "cloud" : "local",
    }),
}));
