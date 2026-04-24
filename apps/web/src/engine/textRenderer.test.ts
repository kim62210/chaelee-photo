import { describe, expect, it } from 'vitest';
import { buildTextLayoutPlan } from './textRenderer';

describe('text renderer planning', () => {
  it('preserves multiline text, glow, outline and background box settings', () => {
    const plan = buildTextLayoutPlan(
      {
        text: '첫 줄\n둘째 줄',
        font: 'Noto Sans KR',
        size: 32,
        color: '#ffffff',
        bold: true,
        italic: false,
        shadow: true,
        outline: true,
        glow: true,
        glowColor: '#ffb0c8',
        glowSize: 25,
        bg: true,
        bgColor: '#000000',
        bgOpacity: 70,
        bgRound: 6,
        bgPad: 8,
        strokeColor: '#000000',
        strokeWidth: 3,
        x: 50,
        y: 60,
        rotate: 12,
        textAlign: 'center',
      },
      2,
    );

    expect(plan.lines).toEqual(['첫 줄', '둘째 줄']);
    expect(plan.font).toContain('700');
    expect(plan.background?.alpha).toBe(0.7);
    expect(plan.glow?.blur).toBe(50);
    expect(plan.stroke?.width).toBe(6);
  });
});
