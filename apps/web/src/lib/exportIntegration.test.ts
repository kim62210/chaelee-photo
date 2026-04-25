import { describe, expect, it } from 'vitest';
import { createExportFileName, planModeExports } from './exportRenderer';

describe('export integration paths', () => {
  it('plans exports for every editor mode', () => {
    const date = new Date('2026-05-10T14:30:25');
    const exports = planModeExports(date, [
      'edit',
      'collage',
      'photobooth',
      'story',
    ]);

    expect(exports.map((item) => item.fileName)).toEqual([
      createExportFileName(date, 'edit', 'png'),
      createExportFileName(date, 'collage', 'png'),
      createExportFileName(date, 'photobooth', 'png'),
      createExportFileName(date, 'story', 'png'),
    ]);
  });
});
