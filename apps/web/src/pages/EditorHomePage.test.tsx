import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { EditorHomePage } from './EditorHomePage';

vi.mock('react-konva', () => ({
  Stage: ({ children }: { children: ReactNode }) =>
    createElement('div', { 'data-testid': 'editor-stage' }, children),
  Layer: ({ children }: { children: ReactNode }) =>
    createElement('div', null, children),
  Rect: () => createElement('div', null),
  Text: ({ text }: { text: string }) => createElement('span', null, text),
  Line: () => createElement('div', null),
}));

describe('EditorHomePage', () => {
  it('renders the photo editor workspace with the real EditorCanvas', () => {
    render(<EditorHomePage />);

    expect(
      screen.getByRole('heading', { name: '사진 편집 워크스페이스' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('editor-stage')).toBeInTheDocument();
    expect(screen.getByText('텍스트 추가')).toBeInTheDocument();
  });
});
