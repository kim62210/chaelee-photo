import { temporal } from 'zundo';
import { useStore } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createStore } from 'zustand/vanilla';
import type {
  CropRect,
  FilterPresetKey,
  FilterState,
  PhotoLayer,
  TextLayer,
} from '../../types/editor';

export interface EditorTextLayer extends TextLayer {
  id: string;
}

export interface EditorPhotoLayer extends PhotoLayer {
  id: string;
}

export interface SnapGuide {
  orientation: 'vertical' | 'horizontal';
  position: number;
}

export type DrawTool = 'pen' | 'mosaic' | 'blur';

export type WatermarkPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface EditorShapeLayer {
  id: string;
  x: number;
  y: number;
  rotate: number;
  char: string;
  size: number;
  opacity: number;
}

export interface DrawStroke {
  id: string;
  tool: DrawTool;
  color: string;
  size: number;
  points: number[];
}

export interface WatermarkState {
  text: string;
  size: number;
  opacity: number;
  color: string;
  position: WatermarkPosition;
  tiled: boolean;
}

export interface FrameState {
  borderWidth: number;
  borderColor: string;
  polaroid: boolean;
}

export interface AddTextLayerInput {
  canvasWidth: number;
  canvasHeight: number;
}

export interface AddPhotoLayerInput {
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface EditorState {
  filterState: FilterState;
  texts: EditorTextLayer[];
  shapes: EditorShapeLayer[];
  photoLayers: EditorPhotoLayer[];
  drawData: DrawStroke[];
  cropRect: CropRect | null;
  watermark: WatermarkState;
  frame: FrameState;
  batchPhotos: string[];
  activeBatchIndex: number;
  snapGuides: SnapGuide[];
  selectedIndex: number | null;
  selectedLayerId: string | null;
  addTextLayer: (input: AddTextLayerInput) => void;
  addPhotoLayer: (input: AddPhotoLayerInput) => void;
  addSticker: (char: string) => void;
  addDrawStroke: (stroke: Omit<DrawStroke, 'id'>) => void;
  setFilterPreset: (preset: FilterPresetKey) => void;
  updateFilterAdjustment: (
    key: Exclude<keyof FilterState, 'preset'>,
    value: number,
  ) => void;
  setCropRect: (cropRect: CropRect | null) => void;
  setWatermark: (watermark: Partial<WatermarkState>) => void;
  setFrame: (frame: Partial<FrameState>) => void;
  setBatchPhotos: (batchPhotos: string[]) => void;
  setActiveBatchIndex: (activeBatchIndex: number) => void;
  setSelectedIndex: (selectedIndex: number | null) => void;
  selectLayer: (id: string | null) => void;
  setSnapGuides: (guides: SnapGuide[]) => void;
}

type EditorHistoryState = Pick<
  EditorState,
  | 'filterState'
  | 'texts'
  | 'photoLayers'
  | 'snapGuides'
  | 'selectedLayerId'
  | 'shapes'
  | 'drawData'
  | 'cropRect'
  | 'watermark'
  | 'frame'
  | 'batchPhotos'
  | 'activeBatchIndex'
  | 'selectedIndex'
>;

export type EditorStoreApi = ReturnType<typeof createEditorStore>;

export const defaultFilterState: FilterState = {
  bright: 100,
  contrast: 100,
  saturate: 100,
  temp: 0,
  tint: 0,
  preset: 'none',
  sharp: 0,
  vignette: 0,
  highlight: 0,
  shadow: 0,
  smooth: 0,
};

export const defaultWatermark: WatermarkState = {
  text: '',
  size: 24,
  opacity: 0.35,
  color: '#ffffff',
  position: 'bottom-right',
  tiled: false,
};

export const defaultFrame: FrameState = {
  borderWidth: 0,
  borderColor: '#ffffff',
  polaroid: false,
};

let layerSequence = 0;

function nextLayerId(prefix: string) {
  layerSequence += 1;
  return `${prefix}-${layerSequence}`;
}

export function createEditorStore() {
  return createStore<EditorState>()(
    temporal(
      immer((set) => ({
        filterState: defaultFilterState,
        texts: [],
        shapes: [],
        photoLayers: [],
        drawData: [],
        cropRect: null,
        watermark: defaultWatermark,
        frame: defaultFrame,
        batchPhotos: [],
        activeBatchIndex: 0,
        snapGuides: [],
        selectedIndex: null,
        selectedLayerId: null,
        addTextLayer: ({ canvasWidth, canvasHeight }) => {
          const id = nextLayerId('text');

          set((state) => {
            state.texts.push({
              id,
              text: '텍스트',
              x: canvasWidth / 2,
              y: canvasHeight / 2,
              rotate: 0,
              font: 'Pretendard',
              size: 48,
              color: '#24131d',
              bold: true,
              italic: false,
              shadow: false,
              outline: false,
              glow: false,
              glowColor: '#e91e8c',
              glowSize: 8,
              bg: false,
              bgColor: '#ffffff',
              bgOpacity: 0.8,
              bgRound: 16,
              bgPad: 12,
              strokeColor: '#ffffff',
              strokeWidth: 0,
              textAlign: 'center',
            });
            state.selectedLayerId = id;
            state.selectedIndex = state.texts.length - 1;
          });
        },
        addPhotoLayer: ({ src, x, y, width, height }) => {
          const id = nextLayerId('photo');

          set((state) => {
            state.photoLayers.push({
              id,
              src,
              x,
              y,
              w: width,
              h: height,
              opacity: 1,
              rotate: 0,
            });
            state.selectedLayerId = id;
            state.selectedIndex = state.photoLayers.length - 1;
          });
        },
        addSticker: (char) => {
          const id = nextLayerId('sticker');

          set((state) => {
            state.shapes.push({
              id,
              char,
              x: 320,
              y: 180,
              rotate: 0,
              size: 56,
              opacity: 1,
            });
            state.selectedLayerId = id;
            state.selectedIndex = state.shapes.length - 1;
          });
        },
        addDrawStroke: (stroke) => {
          const id = nextLayerId('stroke');

          set((state) => {
            state.drawData.push({ id, ...stroke });
          });
        },
        setFilterPreset: (preset) => {
          set((state) => {
            state.filterState.preset = preset;
          });
        },
        updateFilterAdjustment: (key, value) => {
          set((state) => {
            state.filterState[key] = value;
          });
        },
        setCropRect: (cropRect) => {
          set((state) => {
            state.cropRect = cropRect;
          });
        },
        setWatermark: (watermark) => {
          set((state) => {
            state.watermark = { ...state.watermark, ...watermark };
          });
        },
        setFrame: (frame) => {
          set((state) => {
            state.frame = { ...state.frame, ...frame };
          });
        },
        setBatchPhotos: (batchPhotos) => {
          set((state) => {
            state.batchPhotos = batchPhotos;
            state.activeBatchIndex = batchPhotos.length > 0 ? 0 : 0;
          });
        },
        setActiveBatchIndex: (activeBatchIndex) => {
          set((state) => {
            state.activeBatchIndex = activeBatchIndex;
          });
        },
        setSelectedIndex: (selectedIndex) => {
          set((state) => {
            state.selectedIndex = selectedIndex;
          });
        },
        selectLayer: (selectedLayerId) => {
          set((state) => {
            state.selectedLayerId = selectedLayerId;
          });
        },
        setSnapGuides: (snapGuides) => {
          set((state) => {
            state.snapGuides = snapGuides;
          });
        },
      })),
      {
        limit: 30,
        partialize: (state): EditorHistoryState => ({
          filterState: state.filterState,
          texts: state.texts,
          shapes: state.shapes,
          photoLayers: state.photoLayers,
          drawData: state.drawData,
          cropRect: state.cropRect,
          watermark: state.watermark,
          frame: state.frame,
          batchPhotos: state.batchPhotos,
          activeBatchIndex: state.activeBatchIndex,
          snapGuides: state.snapGuides,
          selectedIndex: state.selectedIndex,
          selectedLayerId: state.selectedLayerId,
        }),
      },
    ),
  );
}

export const editorStore = createEditorStore();

export function useEditorStore<T>(selector: (state: EditorState) => T) {
  return useStore(editorStore, selector);
}
