import { describe, expect, it } from 'vitest';
import { filterPresets, getFilterCss } from './filters';

describe('filters engine', () => {
  it('keeps the 10 legacy preset keys', () => {
    expect(Object.keys(filterPresets)).toEqual([
      'foodie',
      'dazz',
      'vsco',
      'kontrast',
      'milky',
      'cinematic',
      'dreamy',
      'y2k',
      'oldmoney',
      'bw',
    ]);
  });

  it('builds legacy filter css with blur and preset suffixes', () => {
    const css = getFilterCss({
      bright: 10,
      contrast: 5,
      saturate: -10,
      temp: 0,
      tint: 0,
      preset: 'foodie',
      sharp: 10,
      vignette: 0,
      highlight: 20,
      shadow: -10,
      smooth: 20,
    });

    expect(css).toContain('brightness(112%)');
    expect(css).toContain('contrast(108%)');
    expect(css).toContain('saturate(90%)');
    expect(css).toContain('blur(2.0px)');
    expect(css).toContain(filterPresets.foodie);
  });
});
