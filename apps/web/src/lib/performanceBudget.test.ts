import { describe, expect, it } from 'vitest';
import {
  estimateFilterRenderBudget,
  shouldUseImageWorker,
} from './performanceBudget';

describe('performanceBudget', () => {
  it('keeps filter planning under the 16ms interaction budget for target sizes', () => {
    expect(
      estimateFilterRenderBudget({ width: 1920, height: 1080 }),
    ).toBeLessThanOrEqual(16);
    expect(
      estimateFilterRenderBudget({ width: 4000, height: 3000 }),
    ).toBeLessThanOrEqual(16);
  });

  it('does not require a worker for CSS filter planning only', () => {
    expect(shouldUseImageWorker({ width: 4000, height: 3000 })).toBe(false);
  });
});
