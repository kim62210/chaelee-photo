import type { TextLayer } from '../types/editor';

export type TextLayoutPlan = {
  lines: string[];
  font: string;
  fill: string;
  stroke: { color: string; width: number } | null;
  glow: { color: string; blur: number } | null;
  background: {
    color: string;
    alpha: number;
    radius: number;
    padding: number;
  } | null;
  align: TextLayer['textAlign'];
  rotate: number;
};

export function buildTextLayoutPlan(
  layer: TextLayer,
  scale: number,
): TextLayoutPlan {
  const fontWeight = layer.bold ? '700' : '400';
  const fontStyle = layer.italic ? 'italic ' : '';

  return {
    lines: layer.text.split('\n'),
    font: `${fontStyle}${fontWeight} ${layer.size * scale}px '${layer.font}', sans-serif`,
    fill: layer.color,
    stroke: layer.outline
      ? { color: layer.strokeColor, width: layer.strokeWidth * scale }
      : null,
    glow: layer.glow
      ? { color: layer.glowColor, blur: layer.glowSize * scale }
      : null,
    background: layer.bg
      ? {
          color: layer.bgColor,
          alpha: layer.bgOpacity / 100,
          radius: layer.bgRound,
          padding: layer.bgPad,
        }
      : null,
    align: layer.textAlign,
    rotate: layer.rotate,
  };
}
