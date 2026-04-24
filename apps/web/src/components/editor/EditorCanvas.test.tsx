import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { EditorStoreApi } from '../../stores/editor/editorStore';
import { createEditorStore } from '../../stores/editor/editorStore';
import { EditorCanvas } from './EditorCanvas';

vi.mock('react-konva', () => ({
  Stage: ({ children }: { children: ReactNode }) =>
    createElement('div', { 'data-testid': 'editor-stage' }, children),
  Layer: ({ children }: { children: ReactNode }) =>
    createElement('div', { 'data-testid': 'editor-layer' }, children),
  Rect: ({ name }: { name?: string }) =>
    createElement('div', {
      'data-testid': name === '사진 레이어' ? 'photo-layer' : 'editor-rect',
    }),
  Text: ({ text }: { text: string }) =>
    createElement('span', { 'data-testid': 'editor-text-layer' }, text),
  Line: () => createElement('div', { 'data-testid': 'snap-guide' }),
}));

function renderCanvas(store: EditorStoreApi) {
  return render(<EditorCanvas store={store} width={640} height={360} />);
}

describe('EditorCanvas', () => {
  it('renders the real editor stage from editorStore state', () => {
    const store = createEditorStore();
    store.getState().addTextLayer({ canvasWidth: 640, canvasHeight: 360 });
    store.getState().addPhotoLayer({
      src: 'blob:photo-layer',
      x: 80,
      y: 48,
      width: 240,
      height: 180,
    });
    store
      .getState()
      .setSnapGuides([{ orientation: 'vertical', position: 320 }]);
    store.getState().addSticker('🍒');
    store.getState().addDrawStroke({
      tool: 'pen',
      color: '#e91e8c',
      size: 8,
      points: [16, 16, 48, 48],
    });
    store.getState().setCropRect({ x: 16, y: 16, width: 320, height: 240 });
    store.getState().setWatermark({ text: 'chaelee' });
    store.getState().setFrame({ borderWidth: 10, polaroid: true });

    renderCanvas(store);

    expect(screen.getByTestId('editor-stage')).toBeInTheDocument();
    expect(screen.getByText('텍스트')).toBeInTheDocument();
    expect(screen.getByText('🍒')).toBeInTheDocument();
    expect(screen.getByText('chaelee')).toBeInTheDocument();
    expect(screen.getByTestId('photo-layer')).toBeInTheDocument();
    expect(screen.getAllByTestId('snap-guide').length).toBeGreaterThanOrEqual(
      2,
    );
  });
});
