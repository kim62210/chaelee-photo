import type {
  ApiEnvelope,
  AuthResponse,
  AuthTokens,
  LoginRequest,
  SignupRequest,
} from '@chaelee/shared-types';
import { authStore } from '../stores/authStore';

const defaultBaseUrl = 'http://localhost:8787';

async function request<TData>(
  path: string,
  init?: RequestInit,
): Promise<ApiEnvelope<TData>> {
  return executeRequest<TData>(path, init, true);
}

export const apiClient = {
  get<TData>(path: string) {
    return request<TData>(path);
  },
  post<TData>(path: string, body: unknown) {
    return request<TData>(path, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  patch<TData>(path: string, body: unknown) {
    return request<TData>(path, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
  delete<TData>(path: string) {
    return request<TData>(path, {
      method: 'DELETE',
    });
  },
  signup(input: SignupRequest) {
    return request<AuthResponse>('/api/v1/auth/signup', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  login(input: LoginRequest) {
    return request<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  requestPasswordReset(email: string) {
    return request<{ accepted: true }>('/api/v1/auth/password/reset', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
  confirmPasswordReset(token: string, newPassword: string) {
    return request<null>('/api/v1/auth/password/confirm', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },
  refresh(refreshToken: string) {
    return request<AuthTokens>('/api/v1/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },
  logout(refreshToken: string) {
    return request<null>('/api/v1/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },
};

function apiBaseUrl() {
  return import.meta.env.VITE_API_BASE_URL ?? defaultBaseUrl;
}

async function executeRequest<TData>(
  path: string,
  init: RequestInit | undefined,
  allowRefresh: boolean,
): Promise<ApiEnvelope<TData>> {
  const tokens = authStore.getState().tokens;
  const headers = new Headers(init?.headers);
  headers.set('content-type', 'application/json');

  if (tokens?.accessToken) {
    headers.set('authorization', `Bearer ${tokens.accessToken}`);
  }

  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    headers,
  });

  if (response.status === 401 && allowRefresh && tokens?.refreshToken) {
    const refreshed = await executeRequest<AuthTokens>(
      '/api/v1/auth/refresh',
      {
        method: 'POST',
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      },
      false,
    );

    const currentUser = authStore.getState().user;
    if (!refreshed.data || !currentUser) {
      authStore.clearSession();
      return response.json() as Promise<ApiEnvelope<TData>>;
    }

    authStore.setSession({
      user: currentUser,
      tokens: refreshed.data,
    });
    return executeRequest(path, init, false);
  }

  return response.json() as Promise<ApiEnvelope<TData>>;
}
