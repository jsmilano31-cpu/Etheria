import {
  isNewerSaveTimestamp,
  migrateAndValidateSaveData,
  type SaveData,
} from "@/services/save/saveSchema";
import { useSaveStore } from "@/stores/save.store";

const LOCAL_SAVE_KEY = "etheria.save.slot1.v1";

/**
 * Local browser persistence service using LocalStorage with Zod schema validation,
 * save versioning/migration, debounced writes, and stale-timestamp protection.
 */
class EtheriaSaveService {
  private debounceTimer: number | null = null;

  public readLocalSave(): SaveData | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(LOCAL_SAVE_KEY);
      if (!raw) return null;
      return migrateAndValidateSaveData(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  public writeLocalSave(save: SaveData): boolean {
    if (typeof window === "undefined") return false;
    try {
      const existing = this.readLocalSave();
      if (existing && !isNewerSaveTimestamp(save.updatedAt, existing.updatedAt)) {
        return false;
      }
      window.localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify({ ...save, mode: "local" }));
      useSaveStore.getState().setHasExistingSave(true);
      return true;
    } catch {
      return false;
    }
  }

  public clearLocalSave(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(LOCAL_SAVE_KEY);
      useSaveStore.getState().setHasExistingSave(false);
    } catch {
      // Ignore storage errors gracefully
    }
  }

  public async hasAnySave(): Promise<boolean> {
    const exists = Boolean(this.readLocalSave());
    useSaveStore.getState().setHasExistingSave(exists);
    return exists;
  }

  public async loadBestSave(): Promise<SaveData | null> {
    return this.readLocalSave();
  }

  public scheduleSave(save: SaveData, immediate = false): void {
    const stamped: SaveData = { ...save, mode: "local", updatedAt: new Date().toISOString() };
    this.writeLocalSave(stamped);

    if (typeof window === "undefined") return;

    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    if (immediate) {
      void this.flushSave(stamped);
    } else {
      this.debounceTimer = window.setTimeout(() => {
        this.debounceTimer = null;
        void this.flushSave(stamped);
      }, 900);
    }
  }

  public async flushSave(save: SaveData): Promise<boolean> {
    const store = useSaveStore.getState();
    store.setSaveStatus("saving");
    const ok = this.writeLocalSave(save);
    store.setLastSavedAt(save.updatedAt);
    store.setSaveStatus(
      ok ? "saved" : "error",
      ok ? null : "Could not write to local browser storage",
    );
    return ok;
  }
}

export const saveService = new EtheriaSaveService();
