import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BgRemovePanel } from './BgRemovePanel';

describe('BgRemovePanel', () => {
  it('shows progress and completion state for background removal', async () => {
    const onComplete = vi.fn();

    render(
      <BgRemovePanel
        image={new Blob(['image'])}
        removeBackground={async (_image, options) => {
          options?.onProgress?.(35);
          options?.onProgress?.(100);
          return new Blob(['result'], { type: 'image/png' });
        }}
        onComplete={onComplete}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '배경 제거' }));

    expect(await screen.findByText('배경 제거 완료')).toBeInTheDocument();
    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));
  });
});
