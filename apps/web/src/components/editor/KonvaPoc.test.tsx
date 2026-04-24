import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { KonvaPoc } from './KonvaPoc';

vi.mock('react-konva', () => ({
  Stage: ({ children }: { children: ReactNode }) =>
    createElement('div', { 'data-testid': 'konva-stage' }, children),
  Layer: ({ children }: { children: ReactNode }) =>
    createElement('div', null, children),
  Rect: () => createElement('div', null),
  Text: ({ text }: { text: string }) => createElement('span', null, text),
}));

describe('KonvaPoc', () => {
  it('renders a proof-of-concept canvas workspace with mapped legacy layers', () => {
    render(<KonvaPoc />);

    expect(screen.getByText('Konva POC')).toBeInTheDocument();
    expect(
      screen.getByText('배경 이미지 + 텍스트 + 이미지 레이어 + 스냅 가이드'),
    ).toBeInTheDocument();
    expect(screen.getByText('배경 레이어')).toBeInTheDocument();
    expect(screen.getAllByText('텍스트 레이어')).toHaveLength(2);
    expect(screen.getAllByText('이미지 레이어')).toHaveLength(2);
    expect(screen.getByText('스냅 가이드')).toBeInTheDocument();
    expect(screen.getByTestId('konva-stage')).toBeInTheDocument();
  });
});
