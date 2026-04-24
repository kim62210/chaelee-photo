import { createStore } from 'zustand/vanilla';

export type StoryTemplateId =
  | 'single'
  | 'vertical-2'
  | 'vertical-3'
  | 'mix-1-2'
  | 'cover'
  | 'grid-4';

export interface StoryState {
  templateId: StoryTemplateId;
  slots: (string | null)[];
  bg: string;
  radius: number;
  topText: string;
  bottomText: string;
  outputSize: { width: 1080; height: 1920 };
  selectTemplate: (templateId: StoryTemplateId) => void;
  dropPhoto: (index: number, src: string) => void;
  setAppearance: (
    appearance: Partial<Pick<StoryState, 'bg' | 'radius'>>,
  ) => void;
  setText: (text: Partial<Pick<StoryState, 'topText' | 'bottomText'>>) => void;
}

function storySlotCount(templateId: StoryTemplateId) {
  if (templateId === 'single' || templateId === 'cover') return 1;
  if (templateId === 'vertical-2') return 2;
  if (templateId === 'vertical-3' || templateId === 'mix-1-2') return 3;
  return 4;
}

function createStorySlots(templateId: StoryTemplateId) {
  return Array.from<string | null>({ length: storySlotCount(templateId) }).fill(
    null,
  );
}

export function createStoryStore() {
  return createStore<StoryState>((set) => ({
    templateId: 'single',
    slots: createStorySlots('single'),
    bg: '#fff8fb',
    radius: 24,
    topText: '',
    bottomText: '',
    outputSize: { width: 1080, height: 1920 },
    selectTemplate: (templateId) =>
      set((state) => ({
        templateId,
        slots: createStorySlots(templateId).map(
          (slot, index) => state.slots[index] ?? slot,
        ),
      })),
    dropPhoto: (index, src) =>
      set((state) => ({
        slots: state.slots.map((slot, slotIndex) =>
          slotIndex === index ? src : slot,
        ),
      })),
    setAppearance: (appearance) => set(appearance),
    setText: (text) => set(text),
  }));
}

export const storyStore = createStoryStore();
