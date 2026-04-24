import { describe, expect, it, vi } from 'vitest';
import { authStore } from '../stores/authStore';
import {
  createPreset,
  deletePreset,
  listPresets,
  updatePreset,
} from './presetClient';

describe('presetClient', () => {
  it('calls preset CRUD endpoints through apiClient', async () => {
    authStore.reset();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify({ data: [], error: null })),
        ),
      );

    await listPresets('filter');
    await createPreset({
      type: 'filter',
      name: '내 기본',
      data: { bright: 110 },
    });
    await updatePreset('preset-1', { name: '수정' });
    await deletePreset('preset-1');

    expect(fetchSpy).toHaveBeenNthCalledWith(
      1,
      'http://localhost:8787/api/v1/presets?type=filter',
      expect.objectContaining({ headers: expect.any(Headers) }),
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(
      2,
      'http://localhost:8787/api/v1/presets',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(
      3,
      'http://localhost:8787/api/v1/presets/preset-1',
      expect.objectContaining({ method: 'PATCH' }),
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(
      4,
      'http://localhost:8787/api/v1/presets/preset-1',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});
