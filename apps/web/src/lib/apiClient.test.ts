import type { ApiEnvelope } from '@chaelee/shared-types';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { authStore } from '../stores/authStore';
import { apiClient } from './apiClient';

describe('apiClient', () => {
  afterEach(() => {
    authStore.reset();
    vi.restoreAllMocks();
  });

  it('retries once with a refreshed access token after a 401 response', async () => {
    authStore.setSession({
      user: {
        id: 'user-1',
        email: 'friend@example.com',
        nickname: '친구',
        role: 'user',
        status: 'active',
      },
      tokens: {
        accessToken: 'old-access',
        refreshToken: 'old-refresh',
      },
    });

    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: null,
            error: { code: 'unauthorized', detail: 'expired' },
          }),
          { status: 401 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
            error: null,
          } satisfies ApiEnvelope<{
            accessToken: string;
            refreshToken: string;
          }>),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: { accepted: true },
            error: null,
          } satisfies ApiEnvelope<{ accepted: true }>),
        ),
      );

    const result = await apiClient.requestPasswordReset('friend@example.com');

    expect(result.data?.accepted).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(authStore.getState().tokens?.accessToken).toBe('new-access');
  });
});
