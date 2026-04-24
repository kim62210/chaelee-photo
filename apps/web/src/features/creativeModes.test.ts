import { describe, expect, it } from 'vitest';
import { createCollageStore } from '../stores/collageStore';
import { createPhotoboothStore } from '../stores/photoboothStore';
import { createStoryStore } from '../stores/storyStore';

describe('creative mode stores', () => {
  it('configures collage layouts, slot transforms, filters, and editor handoff', () => {
    const store = createCollageStore();

    store.getState().selectRatio('4:5');
    store.getState().selectLayout('vertical-3');
    store.getState().placeSlotImage(0, 'blob:slot-a');
    store.getState().moveSlotImage(0, { x: 12, y: -8 });
    store.getState().scaleSlotImage(0, 1.8);
    store.getState().setSlotFilter(0, { preset: 'milky', bright: 112 });
    store.getState().setGlobalOptions({ gap: 20, radius: 18, bg: '#fff8fb' });
    store.getState().setColumnRatio(0, 0.3);
    store.getState().openLongPressMenu(0);
    store.getState().prepareEditorHandoff('data:image/png;base64,collage');

    expect(store.getState().ratioId).toBe('4:5');
    expect(store.getState().slots).toHaveLength(3);
    expect(store.getState().slots[0]).toMatchObject({
      src: 'blob:slot-a',
      x: 12,
      y: -8,
      scale: 1.8,
    });
    expect(store.getState().slotFilters[0]).toMatchObject({ preset: 'milky' });
    expect(store.getState().gap).toBe(20);
    expect(store.getState().colRatios[0]).toBe(0.3);
    expect(store.getState().longPressSlotIndex).toBe(0);
    expect(store.getState().editorHandoffUrl).toContain('collage');
  });

  it('configures photobooth slots, frame, date, and 1200px export plan', () => {
    const store = createPhotoboothStore();

    store.getState().setMode('8-cut');
    store.getState().setFrameColor('#ff00aa');
    store.getState().placePhoto(0, 'blob:first');
    store.getState().removePhoto(0);
    store.getState().setDateMode('custom');
    store.getState().setBottomText('Cherry day');

    expect(store.getState().mode).toBe('8-cut');
    expect(store.getState().slots).toHaveLength(8);
    expect(store.getState().slots[0]).toBeNull();
    expect(store.getState().frameColor).toBe('#ff00aa');
    expect(store.getState().bottomText).toBe('Cherry day');
    expect(store.getState().exportWidth).toBe(1200);
  });

  it('configures story templates, slot drops, text, and 1080x1920 output', () => {
    const store = createStoryStore();

    store.getState().selectTemplate('vertical-2');
    store.getState().dropPhoto(1, 'blob:story');
    store.getState().setAppearance({ bg: '#ffe4f1', radius: 28 });
    store
      .getState()
      .setText({ topText: '오늘의 채리', bottomText: 'good night' });

    expect(store.getState().templateId).toBe('vertical-2');
    expect(store.getState().slots).toHaveLength(2);
    expect(store.getState().slots[1]).toBe('blob:story');
    expect(store.getState().bg).toBe('#ffe4f1');
    expect(store.getState().outputSize).toEqual({ width: 1080, height: 1920 });
  });
});
