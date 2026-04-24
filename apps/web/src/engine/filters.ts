import type { FilterPresetKey, FilterState } from '../types/editor';

export const filterPresets: Record<Exclude<FilterPresetKey, 'none'>, string> = {
  foodie: ' brightness(118%) contrast(88%) saturate(90%) sepia(8%)',
  dazz: ' brightness(105%) contrast(115%) saturate(85%) sepia(18%)',
  vsco: ' brightness(105%) contrast(92%) saturate(88%) sepia(10%)',
  kontrast: ' brightness(98%) contrast(125%) saturate(95%) sepia(8%)',
  milky: ' brightness(115%) contrast(85%) saturate(85%) sepia(5%)',
  cinematic: ' brightness(95%) contrast(120%) saturate(110%) hue-rotate(5deg)',
  dreamy: ' brightness(120%) contrast(85%) saturate(80%) sepia(5%)',
  y2k: ' brightness(108%) contrast(110%) saturate(130%) sepia(5%)',
  oldmoney: ' brightness(100%) contrast(95%) saturate(75%) sepia(22%)',
  bw: ' grayscale(100%) contrast(110%) brightness(105%)',
};

export function getFilterCss(filterState: FilterState) {
  const brightness = 100 + (filterState.bright || 0);
  const contrast = 100 + (filterState.contrast || 0);
  const saturate = 100 + (filterState.saturate || 0);
  const sharpContrast = (filterState.sharp || 0) * 0.3;
  const smoothBlur = (filterState.smooth || 0) / 10;
  const highlightAdjustment = (filterState.highlight || 0) * 0.15;
  const shadowAdjustment = (filterState.shadow || 0) * 0.1;
  const finalBrightness = brightness + highlightAdjustment + shadowAdjustment;
  const finalContrast = contrast + sharpContrast;

  let css = `brightness(${finalBrightness}%) contrast(${finalContrast}%) saturate(${saturate}%)`;
  if (smoothBlur > 0) {
    css += ` blur(${smoothBlur.toFixed(1)}px)`;
  }

  if (filterState.preset !== 'none') {
    css += filterPresets[filterState.preset];
  }

  return css;
}
