import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FontSelector } from './FontSelector';

describe('FontSelector', () => {
  it('renders registry families with preview text and reports selection', () => {
    const handleSelect = vi.fn();

    render(<FontSelector onSelect={handleSelect} />);

    fireEvent.change(screen.getByLabelText('폰트'), {
      target: { value: '나눔손글씨 따뜻한작별' },
    });

    expect(screen.getByText('채리 포토에디터')).toBeInTheDocument();
    expect(handleSelect).toHaveBeenCalledWith('나눔손글씨 따뜻한작별');
  });
});
