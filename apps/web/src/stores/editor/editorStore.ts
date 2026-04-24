import { temporal } from 'zundo';
import { useStore } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createStore } from 'zustand/vanilla';
import type { FilterState, PhotoLayer, TextLayer } from '../../types/editor';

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
  photoLayers: EditorPhotoLayer[];
  snapGuides: SnapGuide[];
  selectedLayerId: string | null;
  addTextLayer: (input: AddTextLayerInput) => void;
  addPhotoLayer: (input: AddPhotoLayerInput) => void;
  selectLayer: (id: string | null) => void;
  setSnapGuides: (guides: SnapGuide[]) => void;
}

type EditorHistoryState = Pick<
  EditorState,
  'filterState' | 'texts' | 'photoLayers' | 'snapGuides' | 'selectedLayerId'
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
        photoLayers: [],
        snapGuides: [],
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
          photoLayers: state.photoLayers,
          snapGuides: state.snapGuides,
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
