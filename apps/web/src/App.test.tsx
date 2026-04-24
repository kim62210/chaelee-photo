import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the current product name', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: '채리 포토에디터' }),
    ).toBeInTheDocument();
  });
});
