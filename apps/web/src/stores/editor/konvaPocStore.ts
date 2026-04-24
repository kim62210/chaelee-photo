import { createStore } from 'zustand/vanilla';

export type SnapGuide = {
  orientation: 'vertical' | 'horizontal';
  position: number;
};

export type KonvaPocState = {
  selectedLayerId: string | null;
  snapGuides: SnapGuide[];
  selectLayer: (id: string | null) => void;
  setSnapGuides: (guides: SnapGuide[]) => void;
};

export function createKonvaPocStore() {
  return createStore<KonvaPocState>((set) => ({
    selectedLayerId: null,
    snapGuides: [],
    selectLayer: (selectedLayerId) => set({ selectedLayerId }),
    setSnapGuides: (snapGuides) => set({ snapGuides }),
  }));
}
