import { describe, expect, it } from 'vitest';
import { createEditorStore, defaultFilterState } from './editorStore';

describe('editorStore', () => {
  it('starts with editable photo-editor state', () => {
    const store = createEditorStore();

    expect(store.getState().filterState).toEqual(defaultFilterState);
    expect(store.getState().texts).toEqual([]);
    expect(store.getState().photoLayers).toEqual([]);
    expect(store.getState().selectedLayerId).toBeNull();
  });

  it('adds and selects a default text layer at the canvas center', () => {
    const store = createEditorStore();

    store.getState().addTextLayer({ canvasWidth: 640, canvasHeight: 360 });

    const [textLayer] = store.getState().texts;
    expect(textLayer).toMatchObject({
      text: '텍스트',
      x: 320,
      y: 180,
      font: 'Pretendard',
      size: 48,
      color: '#24131d',
    });
    expect(store.getState().selectedLayerId).toBe(textLayer.id);
  });

  it('records draggable photo layers and snap guides', () => {
    const store = createEditorStore();

    store.getState().addPhotoLayer({
      src: 'blob:photo-layer',
      x: 80,
      y: 48,
      width: 240,
      height: 180,
    });
    store.getState().setSnapGuides([
      { orientation: 'vertical', position: 320 },
      { orientation: 'horizontal', position: 180 },
    ]);

    expect(store.getState().photoLayers).toHaveLength(1);
    expect(store.getState().photoLayers[0]).toMatchObject({
      src: 'blob:photo-layer',
      w: 240,
      h: 180,
      opacity: 1,
    });
    expect(store.getState().snapGuides).toEqual([
      { orientation: 'vertical', position: 320 },
      { orientation: 'horizontal', position: 180 },
    ]);
  });

  it('keeps editor history with zundo undo and redo', () => {
    const store = createEditorStore();

    store.getState().addTextLayer({ canvasWidth: 640, canvasHeight: 360 });
    const addedLayerId = store.getState().texts[0].id;

    store.temporal.getState().undo();

    expect(store.getState().texts).toEqual([]);
    expect(store.getState().selectedLayerId).toBeNull();

    store.temporal.getState().redo();

    expect(store.getState().texts[0].id).toBe(addedLayerId);
    expect(store.getState().selectedLayerId).toBe(addedLayerId);
  });
});
