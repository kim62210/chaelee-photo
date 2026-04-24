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

    renderCanvas(store);

    expect(screen.getByTestId('editor-stage')).toBeInTheDocument();
    expect(screen.getByText('텍스트')).toBeInTheDocument();
    expect(screen.getByTestId('photo-layer')).toBeInTheDocument();
    expect(screen.getByTestId('snap-guide')).toBeInTheDocument();
  });
});
