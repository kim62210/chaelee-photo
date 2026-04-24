import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { collageStore } from '../stores/collageStore';
import { photoboothStore } from '../stores/photoboothStore';
import { storyStore } from '../stores/storyStore';
import { CreativeModesPanel } from './CreativeModesPanel';

describe('CreativeModesPanel', () => {
  it('renders collage, photobooth, and story controls', () => {
    render(<CreativeModesPanel />);

    fireEvent.click(screen.getByRole('button', { name: '콜라주 3분할' }));
    fireEvent.click(screen.getByRole('button', { name: '포토부스 8컷' }));
    fireEvent.click(screen.getByRole('button', { name: '스토리 2장세로' }));

    expect(collageStore.getState().layoutId).toBe('vertical-3');
    expect(photoboothStore.getState().mode).toBe('8-cut');
    expect(storyStore.getState().templateId).toBe('vertical-2');
  });
});
