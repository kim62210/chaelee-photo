import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the login screen by default for anonymous users', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: '로그인' })).toBeInTheDocument();
  });
});
