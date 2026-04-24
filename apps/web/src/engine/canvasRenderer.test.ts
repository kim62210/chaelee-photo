import { describe, expect, it } from 'vitest';
import { createCanvasRenderPlan, getExportScale } from './canvasRenderer';

describe('canvas render planning', () => {
  it('uses inverse edit scale to recover original export size', () => {
    expect(getExportScale(0.5)).toBe(2);
  });

  it('includes legacy export layer order', () => {
    const plan = createCanvasRenderPlan({
      originalWidth: 1200,
      originalHeight: 800,
      editScale: 0.5,
      includeVignette: true,
      includeBorder: true,
      includeWatermark: true,
      includeDrawLayer: true,
      textCount: 2,
      shapeCount: 3,
      photoLayerCount: 1,
    });

    expect(plan.scale).toBe(2);
    expect(plan.layers).toEqual([
      'base-image',
      'tone-overlay',
      'tint-overlay',
      'vignette',
      'border',
      'photo-layers',
      'watermark',
      'draw-layer',
      'texts',
      'shapes',
    ]);
  });
});
