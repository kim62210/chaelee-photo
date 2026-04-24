import { describe, expectTypeOf, it } from 'vitest';
import type { FilterState, TextLayer } from './editor';

describe('editor types', () => {
  it('captures the legacy filter state shape', () => {
    expectTypeOf<FilterState>().toMatchTypeOf<{
      bright: number;
      contrast: number;
      saturate: number;
      temp: number;
      tint: number;
      preset: string;
      sharp: number;
      vignette: number;
      highlight: number;
      shadow: number;
      smooth: number;
    }>();
  });

  it('captures the legacy text layer fields', () => {
    expectTypeOf<TextLayer>().toMatchTypeOf<{
      text: string;
      font: string;
      size: number;
      rotate: number;
      textAlign: 'left' | 'center' | 'right';
    }>();
  });
});
