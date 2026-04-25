import { describe, expect, it } from 'vitest';
import {
  createKonvaPocStore,
  evaluateKonvaPoc,
  fromExportCoordinate,
  toExportCoordinate,
} from './konvaPocStore';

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

  it('round-trips display and export coordinates for the POC decision', () => {
    const displayPoint = { x: 160, y: 90 };
    const exported = toExportCoordinate(displayPoint, 3);

    expect(exported).toEqual({ x: 480, y: 270 });
    expect(fromExportCoordinate(exported, 3)).toEqual(displayPoint);
    expect(evaluateKonvaPoc()).toEqual({
      decision: 'react-konva',
      reasons: ['drag-events', 'coordinate-roundtrip', 'export-scaling'],
    });
  });
});
