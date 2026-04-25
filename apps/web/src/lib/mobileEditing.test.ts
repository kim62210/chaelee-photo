import { describe, expect, it, vi } from 'vitest';
import { createLongPressHandler, resizeImageDimensions } from './mobileEditing';

describe('mobileEditing utilities', () => {
  it('opens long press actions after 600ms', () => {
    vi.useFakeTimers();
    const open = vi.fn();
    const handler = createLongPressHandler(600, open);

    handler.start(2);
    vi.advanceTimersByTime(599);
    expect(open).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(open).toHaveBeenCalledWith(2);
    vi.useRealTimers();
  });

  it('resizes large images to a max edge of 4096px', () => {
    expect(resizeImageDimensions({ width: 8000, height: 6000 })).toEqual({
      width: 4096,
      height: 3072,
    });
    expect(resizeImageDimensions({ width: 1200, height: 800 })).toEqual({
      width: 1200,
      height: 800,
    });
  });
});
