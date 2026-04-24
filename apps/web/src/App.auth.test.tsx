import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { authStore } from './stores/authStore';

describe('App auth flow', () => {
  beforeEach(() => {
    authStore.reset();
    window.history.replaceState({}, '', '/');
    window.sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('redirects unauthenticated users from /app/editor to /login', async () => {
    window.history.replaceState({}, '', '/app/editor');

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: '로그인' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('초대 코드가 있는 사용자만 가입할 수 있어요.'),
    ).toBeInTheDocument();
  });

  it('renders the authenticated app shell when a user session exists', async () => {
    authStore.setSession({
      user: {
        id: 'user-1',
        email: 'friend@example.com',
        nickname: '친구',
        role: 'user',
        status: 'active',
      },
      tokens: {
        accessToken: 'a'.repeat(64),
        refreshToken: 'b'.repeat(64),
      },
    });
    window.history.replaceState({}, '', '/app/editor');

    render(<App />);

    expect(await screen.findByText('친구님, 돌아왔어요')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '로그아웃' }),
    ).toBeInTheDocument();
  });

  it('stores a session and enters the app shell after successful login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            user: {
              id: 'user-2',
              email: 'login@example.com',
              nickname: '로그인유저',
              role: 'user',
              status: 'active',
            },
            tokens: {
              accessToken: 'a'.repeat(64),
              refreshToken: 'b'.repeat(64),
            },
          },
          error: null,
        }),
      ),
    );

    window.history.replaceState({}, '', '/login');
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText('이메일'), {
      target: { value: 'login@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('비밀번호'), {
      target: { value: 'cherry1206' },
    });
    fireEvent.click(screen.getByRole('button', { name: '로그인' }));

    await waitFor(() => {
      expect(screen.getByText('로그인유저님, 돌아왔어요')).toBeInTheDocument();
    });
    expect(authStore.getState().user?.email).toBe('login@example.com');
  });

  it('creates a session after successful signup and returns to login after logout', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: {
            user: {
              id: 'user-3',
              email: 'signup@example.com',
              nickname: '가입유저',
              role: 'user',
              status: 'active',
            },
            tokens: {
              accessToken: 'c'.repeat(64),
              refreshToken: 'd'.repeat(64),
            },
          },
          error: null,
        }),
      ),
    );

    window.history.replaceState({}, '', '/signup');
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText('초대 코드'), {
      target: { value: 'CHERRY-123456' },
    });
    fireEvent.change(screen.getAllByPlaceholderText('이메일')[0], {
      target: { value: 'signup@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('비밀번호'), {
      target: { value: 'cherry1206' },
    });
    fireEvent.change(screen.getByPlaceholderText('닉네임'), {
      target: { value: '가입유저' },
    });
    fireEvent.click(screen.getByRole('button', { name: '가입하기' }));

    await waitFor(() => {
      expect(screen.getByText('가입유저님, 돌아왔어요')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: '로그아웃' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: '로그인' }),
      ).toBeInTheDocument();
    });
    expect(authStore.getState().user).toBeNull();
  });

  it('submits password reset flows from both reset screens', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: { accepted: true },
            error: null,
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: null,
            error: null,
          }),
        ),
      );

    window.history.replaceState({}, '', '/password/reset');
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText('이메일'), {
      target: { value: 'reset@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: '재설정 링크 보내기' }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    window.history.replaceState({}, '', '/password/confirm');
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText('재설정 토큰'), {
      target: { value: 'token-123' },
    });
    fireEvent.change(screen.getByPlaceholderText('새 비밀번호'), {
      target: { value: 'newcherry1206' },
    });
    fireEvent.click(screen.getByRole('button', { name: '비밀번호 변경' }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });
  });
});
