export type CanvasRenderPlanInput = {
  originalWidth: number;
  originalHeight: number;
  editScale: number;
  includeVignette: boolean;
  includeBorder: boolean;
  includeWatermark: boolean;
  includeDrawLayer: boolean;
  textCount: number;
  shapeCount: number;
  photoLayerCount: number;
};

export type CanvasRenderPlan = {
  width: number;
  height: number;
  scale: number;
  layers: string[];
};

export function getExportScale(editScale: number) {
  return 1 / editScale;
}

export function createCanvasRenderPlan(
  input: CanvasRenderPlanInput,
): CanvasRenderPlan {
  const layers = ['base-image', 'tone-overlay', 'tint-overlay'];

  if (input.includeVignette) {
    layers.push('vignette');
  }
  if (input.includeBorder) {
    layers.push('border');
  }
  if (input.photoLayerCount > 0) {
    layers.push('photo-layers');
  }
  if (input.includeWatermark) {
    layers.push('watermark');
  }
  if (input.includeDrawLayer) {
    layers.push('draw-layer');
  }
  if (input.textCount > 0) {
    layers.push('texts');
  }
  if (input.shapeCount > 0) {
    layers.push('shapes');
  }

  return {
    width: input.originalWidth,
    height: input.originalHeight,
    scale: getExportScale(input.editScale),
    layers,
  };
}
