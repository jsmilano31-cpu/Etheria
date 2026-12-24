import { create } from "zustand";
import type { ObservatoryRealmId } from "@/game/camera/observatoryVista";
import { DEFAULT_PLAYER_SETTINGS } from "@/services/save/saveSchema";
import type {
  ActiveModal,
  DiscoveryEvent,
  InspectOverlayPayload,
  InteractableDefinition,
  JournalSection,
  PlayerSettings,
  QualityPreset,
  ShellLifecyclePhase,
} from "@/types/game";

const SETTINGS_STORAGE_KEY = "etheria.settings.v1";

function loadPersistedSettings(): Partial<PlayerSettings> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PlayerSettings>;
  } catch {
    return {};
  }
}

function persistSettings(settings: PlayerSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface AudioCaption {
  id: number;
  text: string;
}

export type ActiveCinematic = "none" | "intro" | "shrine_awakening";

export interface RegionBannerPayload {
  id: number;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface GameUIState {
  shellPhase: ShellLifecyclePhase;
  statusMessage: string;
  loadingProgress: number;
  isRegionTransitioning: boolean;
  transitionTargetName: string | null;

  // Cinematics & Region Arrival Banners
  activeCinematic: ActiveCinematic;
  cinematicNonce: number;
  cinematicStartedAt: number;
  pendingInspectAfterCinematic: InspectOverlayPayload | null;
  regionBanner: RegionBannerPayload | null;

  // Overlays & modals
  activeModal: ActiveModal;
  journalSection: JournalSection;
  journalSelectedId: string | null;
  inspectOverlay: InspectOverlayPayload | null;
  activeNpcId: string | null;
  dialogueNonce: number;
  observatoryRealmId: ObservatoryRealmId;
  observatoryNonce: number;
  pointerLocked: boolean;
  controlsHintVisible: boolean;

  // HUD dynamic state (low-frequency updates only)
  currentLocationName: string;
  activePrompt: InteractableDefinition | null;
  discoveryToast: DiscoveryEvent | null;
  audioCaption: AudioCaption | null;

  // Player preferences (kept backward-compatible with Phase 0 qualityPreset & reducedMotion)
  qualityPreset: QualityPreset;
  reducedMotion: boolean;
  settings: PlayerSettings;

  // Actions
  setShellPhase: (phase: ShellLifecyclePhase, statusMessage?: string) => void;
  setLoadingProgress: (progress: number, statusMessage?: string) => void;
  setRegionTransition: (
    active: boolean,
    targetName?: string | null,
    statusMessage?: string,
  ) => void;
  startIntroCinematic: () => void;
  startShrineCinematic: (followUpInspect?: InspectOverlayPayload | null) => void;
  finishCinematic: () => void;
  showRegionBanner: (eyebrow: string, title: string, subtitle: string) => void;
  clearRegionBanner: (id?: number) => void;
  setActiveModal: (modal: ActiveModal) => void;
  openJournal: (section?: JournalSection, selectedId?: string | null) => void;
  setJournalSection: (section: JournalSection) => void;
  setJournalSelectedId: (id: string | null) => void;
  openInspectOverlay: (payload: InspectOverlayPayload) => void;
  openNpcDialogue: (npcId: string) => void;
  openObservatoryVista: (realmId?: ObservatoryRealmId) => void;
  setObservatoryRealmId: (realmId: ObservatoryRealmId) => void;
  closeModal: () => void;
  setPointerLocked: (locked: boolean) => void;
  dismissControlsHint: () => void;
  setCurrentLocationName: (name: string) => void;
  setActivePrompt: (prompt: InteractableDefinition | null) => void;
  showDiscoveryToast: (event: DiscoveryEvent | null) => void;
  showAudioCaption: (text: string) => void;
  setQualityPreset: (preset: QualityPreset) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  updateSettings: (partial: Partial<PlayerSettings>) => void;
  resetSettingsToDefault: () => void;
  hydrateSettingsFromStorage: () => void;
  resetShellState: () => void;
}

let captionCounter = 1;
let bannerCounter = 1;

const initialShellFields = {
  shellPhase: "booting" as ShellLifecyclePhase,
  statusMessage: "Preparing the threshold...",
  loadingProgress: 0,
  isRegionTransitioning: false,
  transitionTargetName: null as string | null,
  activeCinematic: "none" as ActiveCinematic,
  cinematicNonce: 0,
  cinematicStartedAt: 0,
  pendingInspectAfterCinematic: null as InspectOverlayPayload | null,
  regionBanner: null as RegionBannerPayload | null,
  activeModal: "none" as ActiveModal,
  journalSection: "atlas" as JournalSection,
  journalSelectedId: null as string | null,
  inspectOverlay: null as InspectOverlayPayload | null,
  activeNpcId: null as string | null,
  dialogueNonce: 0,
  observatoryRealmId: "nexus_overview" as ObservatoryRealmId,
  observatoryNonce: 0,
  pointerLocked: false,
  controlsHintVisible: true,
  currentLocationName: "The World Tree",
  activePrompt: null as InteractableDefinition | null,
  discoveryToast: null as DiscoveryEvent | null,
  audioCaption: null as AudioCaption | null,
  qualityPreset: DEFAULT_PLAYER_SETTINGS.qualityPreset,
  reducedMotion: DEFAULT_PLAYER_SETTINGS.reducedMotion,
  settings: { ...DEFAULT_PLAYER_SETTINGS },
};

export const useGameUIStore = create<GameUIState>((set) => ({
  ...initialShellFields,

  setShellPhase: (shellPhase, statusMessage) =>
    set((state) => ({
      shellPhase,
      statusMessage: statusMessage ?? state.statusMessage,
    })),

  setLoadingProgress: (progress, statusMessage) =>
    set((state) => ({
      loadingProgress: Math.min(100, Math.max(0, Math.round(progress))),
      statusMessage: statusMessage ?? state.statusMessage,
    })),

  setRegionTransition: (active, targetName = null, statusMessage) =>
    set((state) => ({
      isRegionTransitioning: active,
      transitionTargetName: targetName,
      statusMessage: statusMessage ?? state.statusMessage,
      activePrompt: active ? null : state.activePrompt,
      activeModal: active ? "none" : state.activeModal,
      activeCinematic: active ? "none" : state.activeCinematic,
      pendingInspectAfterCinematic: active ? null : state.pendingInspectAfterCinematic,
    })),

  startIntroCinematic: () =>
    set((state) => ({
      activeCinematic: "intro",
      cinematicNonce: state.cinematicNonce + 1,
      cinematicStartedAt: typeof performance !== "undefined" ? performance.now() : Date.now(),
      pendingInspectAfterCinematic: null,
      activeModal: "none",
      inspectOverlay: null,
      activePrompt: null,
      regionBanner: null,
    })),

  startShrineCinematic: (followUpInspect = null) =>
    set((state) => ({
      activeCinematic: "shrine_awakening",
      cinematicNonce: state.cinematicNonce + 1,
      cinematicStartedAt: typeof performance !== "undefined" ? performance.now() : Date.now(),
      pendingInspectAfterCinematic: followUpInspect,
      activeModal: "none",
      inspectOverlay: null,
      activePrompt: null,
    })),

  finishCinematic: () =>
    set((state) => {
      const queued = state.pendingInspectAfterCinematic;
      if (queued) {
        return {
          activeCinematic: "none",
          pendingInspectAfterCinematic: null,
          activeModal: "inspect",
          inspectOverlay: queued,
        };
      }
      return {
        activeCinematic: "none",
        pendingInspectAfterCinematic: null,
      };
    }),

  showRegionBanner: (eyebrow, title, subtitle) => {
    bannerCounter += 1;
    set({
      regionBanner: {
        id: bannerCounter,
        eyebrow,
        title,
        subtitle,
      },
    });
  },

  clearRegionBanner: (id) =>
    set((state) => {
      if (id !== undefined && state.regionBanner?.id !== id) return state;
      return { regionBanner: null };
    }),

  setActiveModal: (activeModal) =>
    set((state) => ({
      activeModal,
      inspectOverlay: activeModal === "inspect" ? state.inspectOverlay : null,
    })),

  openJournal: (section = "atlas", selectedId = null) =>
    set({
      activeModal: "journal",
      journalSection: section,
      journalSelectedId: selectedId,
    }),

  setJournalSection: (journalSection) => set({ journalSection, journalSelectedId: null }),

  setJournalSelectedId: (journalSelectedId) => set({ journalSelectedId }),

  openInspectOverlay: (inspectOverlay) =>
    set({
      activeModal: "inspect",
      inspectOverlay,
      activeNpcId: null,
    }),

  openNpcDialogue: (npcId) =>
    set((state) => ({
      activeModal: "npc_dialogue",
      activeNpcId: npcId,
      dialogueNonce: state.dialogueNonce + 1,
      inspectOverlay: null,
    })),

  openObservatoryVista: (realmId = "nexus_overview") =>
    set((state) => ({
      activeModal: "observatory_vista",
      inspectOverlay: null,
      activeNpcId: null,
      activePrompt: null,
      observatoryRealmId: realmId,
      observatoryNonce: state.observatoryNonce + 1,
    })),

  setObservatoryRealmId: (observatoryRealmId) => set({ observatoryRealmId }),

  closeModal: () =>
    set({
      activeModal: "none",
      inspectOverlay: null,
      activeNpcId: null,
    }),

  setPointerLocked: (pointerLocked) => set({ pointerLocked }),

  dismissControlsHint: () => set({ controlsHintVisible: false }),

  setCurrentLocationName: (currentLocationName) =>
    set((state) =>
      state.currentLocationName === currentLocationName ? state : { currentLocationName },
    ),

  setActivePrompt: (activePrompt) =>
    set((state) =>
      state.activePrompt?.id === activePrompt?.id &&
      state.activePrompt?.label === activePrompt?.label
        ? state
        : { activePrompt },
    ),

  showDiscoveryToast: (discoveryToast) => set({ discoveryToast }),

  showAudioCaption: (text) =>
    set((state) => {
      if (!state.settings.audioCaptions) return state;
      captionCounter += 1;
      return { audioCaption: { id: captionCounter, text } };
    }),

  setQualityPreset: (qualityPreset) =>
    set((state) => {
      const nextSettings = { ...state.settings, qualityPreset };
      persistSettings(nextSettings);
      return { qualityPreset, settings: nextSettings };
    }),

  setReducedMotion: (reducedMotion) =>
    set((state) => {
      const nextSettings = { ...state.settings, reducedMotion };
      persistSettings(nextSettings);
      return { reducedMotion, settings: nextSettings };
    }),

  updateSettings: (partial) =>
    set((state) => {
      const nextSettings: PlayerSettings = { ...state.settings, ...partial };
      persistSettings(nextSettings);
      return {
        settings: nextSettings,
        qualityPreset: nextSettings.qualityPreset,
        reducedMotion: nextSettings.reducedMotion,
      };
    }),

  resetSettingsToDefault: () =>
    set(() => {
      const nextSettings: PlayerSettings = { ...DEFAULT_PLAYER_SETTINGS };
      persistSettings(nextSettings);
      return {
        settings: nextSettings,
        qualityPreset: nextSettings.qualityPreset,
        reducedMotion: nextSettings.reducedMotion,
      };
    }),

  hydrateSettingsFromStorage: () =>
    set((state) => {
      const saved = loadPersistedSettings();
      const merged: PlayerSettings = { ...state.settings, ...saved };
      return {
        settings: merged,
        qualityPreset: merged.qualityPreset,
        reducedMotion: merged.reducedMotion,
      };
    }),

  resetShellState: () =>
    set((state) => ({
      ...initialShellFields,
      settings: state.settings,
      qualityPreset: state.qualityPreset,
      reducedMotion: state.reducedMotion,
    })),
}));
