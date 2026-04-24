import '@testing-library/jest-dom/vitest';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { vi } from 'vitest';

vi.mock('react-konva', () => ({
  Stage: ({ children }: { children: ReactNode }) =>
    createElement('div', { 'data-testid': 'editor-stage' }, children),
  Layer: ({ children }: { children: ReactNode }) =>
    createElement('div', null, children),
  Rect: ({ name }: { name?: string }) =>
    createElement('div', {
      'data-testid': name === '사진 레이어' ? 'photo-layer' : 'editor-rect',
    }),
  Text: ({ text }: { text: string }) => createElement('span', null, text),
  Line: () => createElement('div', { 'data-testid': 'snap-guide' }),
}));
