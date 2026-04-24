import { describe, expect, it, vi } from 'vitest';
import { createPresetStore } from '../stores/presetStore';
import {
  createBackgroundRemovalJob,
  preloadBackgroundRemovalModel,
} from './bgRemoval';
import {
  createBatchZip,
  createExportFileName,
  planExport,
  revokeExportUrl,
} from './exportRenderer';
import {
  createFontLoader,
  fontRegistry,
  rememberRecentFont,
} from './fontRegistry';

describe('platform feature foundations', () => {
  it('keeps 50+ font metadata and recent font tracking', () => {
    expect(fontRegistry.length).toBeGreaterThanOrEqual(50);

    const recent = rememberRecentFont(['Pretendard'], '나눔손글씨 따뜻한작별');

    expect(recent).toEqual(['나눔손글씨 따뜻한작별', 'Pretendard']);
  });

  it('loads fonts once through the dynamic font loader', async () => {
    const loadedFamilies: string[] = [];
    const loader = createFontLoader({
      load: async (font) => {
        loadedFamilies.push(font.family);
      },
    });

    await loader.loadFont('Pretendard');
    await loader.loadFont('Pretendard');

    expect(loadedFamilies).toEqual(['Pretendard']);
    expect(loader.loadedFonts.has('Pretendard')).toBe(true);
  });

  it('creates cancellable background removal jobs through an adapter', async () => {
    const job = createBackgroundRemovalJob('imgly');
    const progress: number[] = [];

    const result = await job.removeBackground(new Blob(['image']), {
      onProgress: (value) => progress.push(value),
    });

    expect(result.type).toBe('image/png');
    expect(progress).toEqual([0, 100]);
    expect(job.publicPath).toBe('/imgly/');
  });

  it('preloads the configured background removal model path', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 200 }));

    await preloadBackgroundRemovalModel('transformers');

    expect(fetchSpy).toHaveBeenCalledWith('/transformers/', { method: 'HEAD' });
  });

  it('manages presets with limits, offline queue, and legacy migration detection', () => {
    const store = createPresetStore();

    store
      .getState()
      .savePreset({ type: 'filter', name: '내 기본', data: { bright: 110 } });
    store.getState().queueOfflineSync('preset-1');
    store
      .getState()
      .detectLegacyPresets({ cherry_filter_presets: '[{"name":"old"}]' });

    expect(store.getState().presets[0]).toMatchObject({ name: '내 기본' });
    expect(store.getState().offlineQueue).toEqual(['preset-1']);
    expect(store.getState().legacyMigrationAvailable).toBe(true);
  });

  it('plans exports with original-scale coordinates and cleanup helpers', () => {
    const plan = planExport({
      displayWidth: 640,
      originalWidth: 1920,
      format: 'jpeg',
      quality: 85,
      type: 'edit',
    });
    const revokeSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => undefined);

    expect(plan.scale).toBe(3);
    expect(plan.mimeType).toBe('image/jpeg');
    expect(plan.quality).toBe(0.85);
    expect(
      createExportFileName(new Date('2026-05-10T14:30:25'), 'edit', 'png'),
    ).toBe('chaelee_20260510_143025_edit.png');

    revokeExportUrl('blob:export');
    expect(revokeSpy).toHaveBeenCalledWith('blob:export');
  });

  it('creates batch export zip blobs', async () => {
    const zip = await createBatchZip([
      { name: 'first.png', blob: new Blob(['first']) },
      { name: 'second.png', blob: new Blob(['second']) },
    ]);

    expect(zip.type).toBe('application/zip');
    expect(zip.size).toBeGreaterThan(0);
  });
});
