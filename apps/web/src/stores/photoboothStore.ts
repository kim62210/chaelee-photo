import { createStore } from 'zustand/vanilla';

export type PhotoboothMode = '4-cut' | '8-cut';
export type DateMode = 'auto' | 'custom';

export interface PhotoboothState {
  mode: PhotoboothMode;
  slots: (string | null)[];
  frameColor: string;
  dateMode: DateMode;
  bottomText: string;
  exportWidth: number;
  setMode: (mode: PhotoboothMode) => void;
  setFrameColor: (frameColor: string) => void;
  placePhoto: (index: number, src: string) => void;
  removePhoto: (index: number) => void;
  setDateMode: (dateMode: DateMode) => void;
  setBottomText: (bottomText: string) => void;
}

function createPhotoboothSlots(mode: PhotoboothMode) {
  return Array.from<string | null>({ length: mode === '8-cut' ? 8 : 4 }).fill(
    null,
  );
}

export function createPhotoboothStore() {
  return createStore<PhotoboothState>((set) => ({
    mode: '4-cut',
    slots: createPhotoboothSlots('4-cut'),
    frameColor: '#ffffff',
    dateMode: 'auto',
    bottomText: new Date().toISOString().slice(0, 10).replaceAll('-', '.'),
    exportWidth: 1200,
    setMode: (mode) =>
      set((state) => ({
        mode,
        slots: createPhotoboothSlots(mode).map(
          (slot, index) => state.slots[index] ?? slot,
        ),
      })),
    setFrameColor: (frameColor) => set({ frameColor }),
    placePhoto: (index, src) =>
      set((state) => ({
        slots: state.slots.map((slot, slotIndex) =>
          slotIndex === index ? src : slot,
        ),
      })),
    removePhoto: (index) =>
      set((state) => ({
        slots: state.slots.map((slot, slotIndex) =>
          slotIndex === index ? null : slot,
        ),
      })),
    setDateMode: (dateMode) => set({ dateMode }),
    setBottomText: (bottomText) => set({ bottomText }),
  }));
}

export const photoboothStore = createPhotoboothStore();
