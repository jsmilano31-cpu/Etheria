import {
  isNewerSaveTimestamp,
  migrateAndValidateSaveData,
  type SaveData,
} from "@/services/save/saveSchema";
import { getSupabaseBrowserClient } from "@/services/supabase/client";
import { useSaveStore } from "@/stores/save.store";

const LOCAL_SAVE_KEY = "etheria.save.slot1.v1";

/**
 * Unified persistence layer supporting:
 * - Immediate Guest / LocalStorage saves (zero external credentials required)
 * - Authenticated Supabase Cloud saves (game_saves, player_discoveries, player_artifacts, player_region_states)
 * - Idempotent upserts, versioned schema validation, stale-timestamp guards, and offline retry queue
 */
class EtheriaSaveService {
  private debounceTimer: number | null = null;
  private retryTimer: number | null = null;
  private pendingSave: SaveData | null = null;
  private retryCount = 0;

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
        return false; // Refuse stale overwrite
      }
      window.localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(save));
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
      // Ignore storage error
    }
  }

  public async hasAnySave(): Promise<boolean> {
    if (this.readLocalSave()) {
      useSaveStore.getState().setHasExistingSave(true);
      return true;
    }
    const cloud = await this.loadCloudSave();
    const exists = Boolean(cloud);
    useSaveStore.getState().setHasExistingSave(exists);
    return exists;
  }

  public async loadBestSave(): Promise<SaveData | null> {
    const local = this.readLocalSave();
    const cloud = await this.loadCloudSave();

    if (local && cloud) {
      return isNewerSaveTimestamp(cloud.updatedAt, local.updatedAt) ? cloud : local;
    }
    return cloud ?? local;
  }

  public async loadCloudSave(slotNumber = 1): Promise<SaveData | null> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return null;

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      useSaveStore.getState().setAuthUser({ id: user.id, email: user.email ?? null });

      const { data: saveRow, error } = await supabase
        .from("game_saves")
        .select("*")
        .eq("user_id", user.id)
        .eq("slot_number", slotNumber)
        .maybeSingle();

      if (error || !saveRow) return null;

      const [discRes, artRes, regRes] = await Promise.all([
        supabase.from("player_discoveries").select("*").eq("save_id", saveRow.id),
        supabase.from("player_artifacts").select("*").eq("save_id", saveRow.id),
        supabase.from("player_region_states").select("*").eq("save_id", saveRow.id),
      ]);

      const gameState = (saveRow.game_state ?? {}) as {
        bestiaryStages?: Record<string, string>;
        clueIds?: string[];
      };

      const regionStates: Record<string, unknown> = {};
      for (const r of regRes.data ?? []) {
        regionStates[r.region_id] = r.state ?? {};
      }

      return migrateAndValidateSaveData({
        saveVersion: saveRow.save_version,
        saveId: saveRow.id,
        slotNumber: saveRow.slot_number,
        saveName: saveRow.save_name,
        mode: "cloud",
        currentRegionId: saveRow.current_region_id,
        spawnState: saveRow.spawn_state,
        discoveries: (discRes.data ?? []).map((d) => ({
          discoveryId: d.discovery_id,
          discoveryType: d.discovery_type,
          regionId: d.region_id,
          discoveredAt: d.discovered_at,
          metadata: d.metadata ?? undefined,
        })),
        artifacts: (artRes.data ?? []).map((a) => ({
          artifactId: a.artifact_id,
          collectedAt: a.collected_at,
          activated: Boolean((a.state as { activated?: boolean } | null)?.activated),
        })),
        bestiaryStages: gameState.bestiaryStages ?? {},
        clueIds: gameState.clueIds ?? [],
        regionStates,
        createdAt: saveRow.created_at,
        updatedAt: saveRow.updated_at,
      });
    } catch {
      return null;
    }
  }

  public scheduleSave(save: SaveData, immediate = false): void {
    const stamped: SaveData = { ...save, updatedAt: new Date().toISOString() };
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

    // Always persist locally first so progress is never lost offline
    this.writeLocalSave(save);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      store.setStorageMode("local");
      store.setLastSavedAt(save.updatedAt);
      store.setSaveStatus("saved");
      return true;
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        store.setStorageMode("local");
        store.setLastSavedAt(save.updatedAt);
        store.setSaveStatus("saved");
        return true;
      }

      store.setAuthUser({ id: user.id, email: user.email ?? null });

      // Ensure profile exists
      await supabase.from("player_profiles").upsert(
        {
          id: user.id,
          display_name: user.email?.split("@")[0] ?? "Traveler",
          updated_at: save.updatedAt,
        },
        { onConflict: "id" },
      );

      // Upsert main game save slot idempotently
      const { data: savedRow, error: saveErr } = await supabase
        .from("game_saves")
        .upsert(
          {
            user_id: user.id,
            slot_number: save.slotNumber,
            save_name: save.saveName,
            current_region_id: save.currentRegionId,
            spawn_state: save.spawnState,
            game_state: {
              bestiaryStages: save.bestiaryStages,
              clueIds: save.clueIds,
            },
            save_version: save.saveVersion,
            updated_at: save.updatedAt,
          },
          { onConflict: "user_id,slot_number" },
        )
        .select("id")
        .single();

      if (saveErr || !savedRow) {
        throw new Error(saveErr?.message ?? "Failed to upsert game save");
      }

      const saveId = savedRow.id as string;

      if (save.discoveries.length > 0) {
        const { error: dErr } = await supabase.from("player_discoveries").upsert(
          save.discoveries.map((d) => ({
            save_id: saveId,
            discovery_id: d.discoveryId,
            discovery_type: d.discoveryType,
            region_id: d.regionId,
            discovered_at: d.discoveredAt,
            metadata: d.metadata ?? {},
          })),
          { onConflict: "save_id,discovery_id" },
        );
        if (dErr) throw new Error(dErr.message);
      }

      if (save.artifacts.length > 0) {
        const { error: aErr } = await supabase.from("player_artifacts").upsert(
          save.artifacts.map((a) => ({
            save_id: saveId,
            artifact_id: a.artifactId,
            collected_at: a.collectedAt,
            state: { activated: a.activated },
          })),
          { onConflict: "save_id,artifact_id" },
        );
        if (aErr) throw new Error(aErr.message);
      }

      const regionEntries = Object.entries(save.regionStates);
      if (regionEntries.length > 0) {
        const { error: rErr } = await supabase.from("player_region_states").upsert(
          regionEntries.map(([regionId, state]) => ({
            save_id: saveId,
            region_id: regionId,
            state,
            updated_at: save.updatedAt,
          })),
          { onConflict: "save_id,region_id" },
        );
        if (rErr) throw new Error(rErr.message);
      }

      this.pendingSave = null;
      this.retryCount = 0;
      store.setPendingRetries(0);
      store.setLastSavedAt(save.updatedAt);
      store.setSaveStatus("saved");
      return true;
    } catch (err) {
      this.pendingSave = save;
      this.retryCount += 1;
      store.setPendingRetries(this.retryCount);
      store.setSaveStatus(
        "queued",
        err instanceof Error ? `Cloud sync queued (${err.message})` : "Cloud sync queued offline",
      );
      this.scheduleRetry();
      return false;
    }
  }

  private scheduleRetry(): void {
    if (typeof window === "undefined" || this.retryTimer !== null || this.retryCount > 5) return;
    const delayMs = Math.min(30_000, 2000 * Math.pow(2, this.retryCount - 1));
    this.retryTimer = window.setTimeout(() => {
      this.retryTimer = null;
      if (this.pendingSave) {
        void this.flushSave(this.pendingSave);
      }
    }, delayMs);
  }
}

export const saveService = new EtheriaSaveService();
