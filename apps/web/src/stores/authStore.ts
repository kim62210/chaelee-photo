import type { AuthResponse, AuthTokens, AuthUser } from '@chaelee/shared-types';
import { useSyncExternalStore } from 'react';

const storageKey = 'chaelee.auth';

export type AuthStatus = 'idle' | 'authenticated' | 'anonymous';

export type AuthState = {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  status: AuthStatus;
};

type SessionPayload = Pick<AuthResponse, 'user' | 'tokens'>;

type AuthStore = {
  subscribe: (listener: () => void) => () => void;
  getState: () => AuthState;
  hydrate: () => void;
  setSession: (payload: SessionPayload) => void;
  clearSession: () => void;
  reset: () => void;
};

const listeners = new Set<() => void>();

let state: AuthState = {
  user: null,
  tokens: null,
  status: 'idle',
};

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function saveSession(payload: SessionPayload | null) {
  if (payload) {
    window.sessionStorage.setItem(storageKey, JSON.stringify(payload));
    return;
  }

  window.sessionStorage.removeItem(storageKey);
}

function applyState(nextState: AuthState) {
  state = nextState;
  emit();
}

export const authStore: AuthStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getState() {
    return state;
  },
  hydrate() {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) {
      applyState({ user: null, tokens: null, status: 'anonymous' });
      return;
    }

    const parsed = JSON.parse(raw) as SessionPayload;
    applyState({
      user: parsed.user,
      tokens: parsed.tokens,
      status: 'authenticated',
    });
  },
  setSession(payload) {
    saveSession(payload);
    applyState({
      user: payload.user,
      tokens: payload.tokens,
      status: 'authenticated',
    });
  },
  clearSession() {
    saveSession(null);
    applyState({ user: null, tokens: null, status: 'anonymous' });
  },
  reset() {
    saveSession(null);
    applyState({ user: null, tokens: null, status: 'idle' });
  },
};

export function useAuthStore() {
  return useSyncExternalStore(
    authStore.subscribe,
    authStore.getState,
    authStore.getState,
  );
}
