import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CreativeModesPanel } from './CreativeModesPanel';

describe('CreativeModesPanel', () => {
  it('opens collage action menu on long press', () => {
    vi.useFakeTimers();
    render(<CreativeModesPanel />);

    fireEvent.pointerDown(screen.getByRole('button', { name: '콜라주 3분할' }));
    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(screen.getByRole('menu')).toHaveTextContent('콜라주 슬롯 1 메뉴');
    vi.useRealTimers();
  });
});
