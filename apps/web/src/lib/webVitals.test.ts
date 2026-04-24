import { describe, expect, it, vi } from 'vitest';
import { reportWebVitals } from './webVitals';

vi.mock('web-vitals', () => ({
  onCLS: vi.fn(),
  onINP: vi.fn(),
  onLCP: vi.fn(),
}));

describe('reportWebVitals', () => {
  it('registers core web vitals callbacks', async () => {
    const webVitals = await import('web-vitals');
    const reporter = vi.fn();

    reportWebVitals(reporter);

    expect(webVitals.onCLS).toHaveBeenCalledWith(reporter);
    expect(webVitals.onINP).toHaveBeenCalledWith(reporter);
    expect(webVitals.onLCP).toHaveBeenCalledWith(reporter);
  });
});
