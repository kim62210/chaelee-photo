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

export function toExportCoordinate(
  point: { x: number; y: number },
  scale: number,
) {
  return {
    x: Math.round(point.x * scale),
    y: Math.round(point.y * scale),
  };
}

export function fromExportCoordinate(
  point: { x: number; y: number },
  scale: number,
) {
  return {
    x: Math.round(point.x / scale),
    y: Math.round(point.y / scale),
  };
}

export function evaluateKonvaPoc() {
  return {
    decision: 'react-konva' as const,
    reasons: ['drag-events', 'coordinate-roundtrip', 'export-scaling'],
  };
}
