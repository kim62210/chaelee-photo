import { createStore } from 'zustand/vanilla';

export type CollageRatioId =
  | '1:1'
  | '4:5'
  | '9:16'
  | '3:4'
  | '16:9'
  | '4:3'
  | '2:3'
  | '1:1.91';
export type CollageLayoutId =
  | 'horizontal-2'
  | 'vertical-2'
  | 'vertical-3'
  | 'grid-4';

export interface CollageSlot {
  src: string | null;
  x: number;
  y: number;
  scale: number;
}

export interface SlotFilter {
  preset: string;
  bright: number;
  contrast: number;
  saturate: number;
}

export interface CollageState {
  ratioId: CollageRatioId;
  layoutId: CollageLayoutId;
  colRatios: number[];
  slots: CollageSlot[];
  slotFilters: SlotFilter[];
  gap: number;
  radius: number;
  bg: string;
  longPressSlotIndex: number | null;
  editorHandoffUrl: string | null;
  selectRatio: (ratioId: CollageRatioId) => void;
  selectLayout: (layoutId: CollageLayoutId) => void;
  placeSlotImage: (index: number, src: string) => void;
  moveSlotImage: (index: number, position: { x: number; y: number }) => void;
  scaleSlotImage: (index: number, scale: number) => void;
  setSlotFilter: (index: number, filter: Partial<SlotFilter>) => void;
  setGlobalOptions: (
    options: Partial<Pick<CollageState, 'gap' | 'radius' | 'bg'>>,
  ) => void;
  setColumnRatio: (index: number, ratio: number) => void;
  openLongPressMenu: (index: number) => void;
  prepareEditorHandoff: (url: string) => void;
}

const defaultFilter: SlotFilter = {
  preset: 'none',
  bright: 100,
  contrast: 100,
  saturate: 100,
};

function createSlots(count: number) {
  return Array.from({ length: count }, () => ({
    src: null,
    x: 0,
    y: 0,
    scale: 1,
  }));
}

function slotCount(layoutId: CollageLayoutId) {
  if (layoutId === 'vertical-3') return 3;
  if (layoutId === 'grid-4') return 4;
  return 2;
}

export function createCollageStore() {
  return createStore<CollageState>((set) => ({
    ratioId: '1:1',
    layoutId: 'horizontal-2',
    colRatios: [0.5, 0.5],
    slots: createSlots(2),
    slotFilters: [{ ...defaultFilter }, { ...defaultFilter }],
    gap: 8,
    radius: 12,
    bg: '#ffffff',
    longPressSlotIndex: null,
    editorHandoffUrl: null,
    selectRatio: (ratioId) => set({ ratioId }),
    selectLayout: (layoutId) =>
      set((state) => {
        const count = slotCount(layoutId);
        return {
          layoutId,
          slots: createSlots(count).map(
            (slot, index) => state.slots[index] ?? slot,
          ),
          slotFilters: createSlots(count).map(
            (_, index) => state.slotFilters[index] ?? { ...defaultFilter },
          ),
        };
      }),
    placeSlotImage: (index, src) =>
      set((state) => ({
        slots: state.slots.map((slot, slotIndex) =>
          slotIndex === index ? { ...slot, src } : slot,
        ),
      })),
    moveSlotImage: (index, position) =>
      set((state) => ({
        slots: state.slots.map((slot, slotIndex) =>
          slotIndex === index ? { ...slot, ...position } : slot,
        ),
      })),
    scaleSlotImage: (index, scale) =>
      set((state) => ({
        slots: state.slots.map((slot, slotIndex) =>
          slotIndex === index
            ? { ...slot, scale: Math.min(3, Math.max(0.5, scale)) }
            : slot,
        ),
      })),
    setSlotFilter: (index, filter) =>
      set((state) => ({
        slotFilters: state.slotFilters.map((slotFilter, slotIndex) =>
          slotIndex === index ? { ...slotFilter, ...filter } : slotFilter,
        ),
      })),
    setGlobalOptions: (options) => set(options),
    setColumnRatio: (index, ratio) =>
      set((state) => ({
        colRatios: state.colRatios.map((value, valueIndex) =>
          valueIndex === index ? ratio : value,
        ),
      })),
    openLongPressMenu: (longPressSlotIndex) => set({ longPressSlotIndex }),
    prepareEditorHandoff: (editorHandoffUrl) => set({ editorHandoffUrl }),
  }));
}

export const collageStore = createCollageStore();
