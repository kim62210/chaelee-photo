import { describe, expect, it } from 'vitest';
import {
  calculateRatioCanvasSize,
  getFlipScale,
  rotateRightAngleSize,
} from './imageProcessing';

describe('image processing geometry', () => {
  it('pads images to the selected ratio like the legacy editor', () => {
    expect(
      calculateRatioCanvasSize({ width: 1200, height: 800 }, [4, 5]),
    ).toEqual({ width: 1200, height: 1500 });
    expect(
      calculateRatioCanvasSize({ width: 800, height: 1200 }, [16, 9]),
    ).toEqual({ width: 2133, height: 1200 });
  });

  it('swaps dimensions only for right-angle rotations', () => {
    expect(rotateRightAngleSize({ width: 1200, height: 800 }, 90)).toEqual({
      width: 800,
      height: 1200,
    });
    expect(rotateRightAngleSize({ width: 1200, height: 800 }, -90)).toEqual({
      width: 800,
      height: 1200,
    });
    expect(rotateRightAngleSize({ width: 1200, height: 800 }, 180)).toEqual({
      width: 1200,
      height: 800,
    });
  });

  it('returns canvas flip scale values for horizontal and vertical flip', () => {
    expect(getFlipScale('horizontal')).toEqual({ scaleX: -1, scaleY: 1 });
    expect(getFlipScale('vertical')).toEqual({ scaleX: 1, scaleY: -1 });
  });
});
