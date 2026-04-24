import { createStore } from 'zustand/vanilla';

export type PresetType = 'filter' | 'text';

export interface LocalPreset {
  id: string;
  type: PresetType;
  name: string;
  data: Record<string, unknown>;
}

export interface PresetState {
  presets: LocalPreset[];
  offlineQueue: string[];
  legacyMigrationAvailable: boolean;
  savePreset: (preset: Omit<LocalPreset, 'id'>) => void;
  deletePreset: (id: string) => void;
  queueOfflineSync: (id: string) => void;
  detectLegacyPresets: (storage: Record<string, string | null>) => void;
}

let presetSequence = 0;

function nextPresetId() {
  presetSequence += 1;
  return `preset-${presetSequence}`;
}

export function createPresetStore() {
  return createStore<PresetState>((set) => ({
    presets: [],
    offlineQueue: [],
    legacyMigrationAvailable: false,
    savePreset: (preset) =>
      set((state) => {
        const sameTypeCount = state.presets.filter(
          (item) => item.type === preset.type,
        ).length;
        if (sameTypeCount >= 50) {
          return state;
        }
        return {
          presets: [...state.presets, { id: nextPresetId(), ...preset }],
        };
      }),
    deletePreset: (id) =>
      set((state) => ({
        presets: state.presets.filter((preset) => preset.id !== id),
      })),
    queueOfflineSync: (id) =>
      set((state) => ({ offlineQueue: [...state.offlineQueue, id] })),
    detectLegacyPresets: (storage) =>
      set({
        legacyMigrationAvailable: Boolean(
          storage.cherry_filter_presets || storage.cherry_text_presets,
        ),
      }),
  }));
}

export const presetStore = createPresetStore();
