import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createEditorStore } from '../../stores/editor/editorStore';
import { EditorPanels } from './EditorPanels';

describe('EditorPanels', () => {
  it('connects photo editor controls to editorStore actions', () => {
    const store = createEditorStore();

    render(<EditorPanels store={store} canvasWidth={640} canvasHeight={360} />);

    fireEvent.click(screen.getByRole('button', { name: 'VSCO A6' }));
    fireEvent.change(screen.getByLabelText('밝기'), {
      target: { value: '116' },
    });
    fireEvent.click(screen.getByRole('button', { name: '4:5 자르기' }));
    fireEvent.click(screen.getByRole('button', { name: '텍스트 추가' }));
    fireEvent.click(screen.getByRole('button', { name: '🍒' }));
    fireEvent.click(screen.getByRole('button', { name: '사진 레이어 추가' }));
    fireEvent.click(screen.getByRole('button', { name: '펜 스트로크' }));
    fireEvent.change(screen.getByLabelText('워터마크'), {
      target: { value: 'chaelee' },
    });
    fireEvent.click(screen.getByRole('button', { name: '폴라로이드' }));
    fireEvent.click(screen.getByRole('button', { name: '배치 샘플' }));

    expect(store.getState().filterState).toMatchObject({
      preset: 'vsco',
      bright: 116,
    });
    expect(store.getState().cropRect).toEqual({
      x: 176,
      y: 0,
      width: 288,
      height: 360,
    });
    expect(store.getState().texts).toHaveLength(1);
    expect(store.getState().shapes).toHaveLength(1);
    expect(store.getState().photoLayers).toHaveLength(1);
    expect(store.getState().drawData).toHaveLength(1);
    expect(store.getState().watermark.text).toBe('chaelee');
    expect(store.getState().frame.polaroid).toBe(true);
    expect(store.getState().batchPhotos).toHaveLength(2);
  });
});
