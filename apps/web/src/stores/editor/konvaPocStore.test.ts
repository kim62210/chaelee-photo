import { describe, expect, it } from 'vitest';
import { createKonvaPocStore } from './konvaPocStore';

describe('konvaPocStore', () => {
  it('tracks the selected layer and snap guides independently', () => {
    const store = createKonvaPocStore();

    store.getState().selectLayer('text-1');
    store.getState().setSnapGuides([
      { orientation: 'vertical', position: 320 },
      { orientation: 'horizontal', position: 180 },
    ]);

    expect(store.getState().selectedLayerId).toBe('text-1');
    expect(store.getState().snapGuides).toHaveLength(2);
  });
});
