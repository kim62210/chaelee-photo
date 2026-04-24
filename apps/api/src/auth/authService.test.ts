import { describe, expect, it } from 'vitest';
import { createAuthService } from './authService';
import { createMemoryAuthRepository } from './memoryAuthRepository';

describe('authService', () => {
  it('creates an active user with a valid one-time invite and rejects invite reuse', async () => {
    const repository = createMemoryAuthRepository();
    const service = createAuthService(repository);
    await repository.createInvite({
      code: 'CHERRY-123456',
      issuedBy: 'admin',
      expiresAt: futureDate(),
    });

    const result = await service.signup({
      email: 'friend@example.com',
      password: 'cherry1206',
      nickname: '채리친구',
      inviteCode: 'CHERRY-123456',
    });

    expect(result.user.status).toBe('active');
    expect(result.tokens.accessToken).toHaveLength(64);
    await expect(
      service.signup({
        email: 'other@example.com',
        password: 'cherry1206',
        nickname: '다른친구',
        inviteCode: 'CHERRY-123456',
      }),
    ).rejects.toMatchObject({ code: 'invite_already_used' });
  });

  it('rejects expired invites, duplicate emails, and weak passwords with spec codes', async () => {
    const repository = createMemoryAuthRepository();
    const service = createAuthService(repository);
    await repository.createInvite({
      code: 'EXPIRED-1234',
      issuedBy: 'admin',
      expiresAt: pastDate(),
    });
    await repository.createInvite({
      code: 'VALID-123456',
      issuedBy: 'admin',
      expiresAt: futureDate(),
    });

    await expect(
      service.signup({
        email: 'a@example.com',
        password: 'cherry1206',
        nickname: '친구',
        inviteCode: 'EXPIRED-1234',
      }),
    ).rejects.toMatchObject({ code: 'invite_expired' });
    await expect(
      service.signup({
        email: 'a@example.com',
        password: 'short',
        nickname: '친구',
        inviteCode: 'VALID-123456',
      }),
    ).rejects.toMatchObject({ code: 'weak_password' });

    await service.signup({
      email: 'a@example.com',
      password: 'cherry1206',
      nickname: '친구',
      inviteCode: 'VALID-123456',
    });
    await repository.createInvite({
      code: 'SECOND-1234',
      issuedBy: 'admin',
      expiresAt: futureDate(),
    });

    await expect(
      service.signup({
        email: 'a@example.com',
        password: 'cherry1206',
        nickname: '친구2',
        inviteCode: 'SECOND-1234',
      }),
    ).rejects.toMatchObject({ code: 'email_already_exists' });
  });

  it('logs in, rotates refresh tokens, and invalidates sessions on logout', async () => {
    const repository = createMemoryAuthRepository();
    const service = createAuthService(repository);
    await repository.createInvite({
      code: 'LOGIN-123456',
      issuedBy: 'admin',
      expiresAt: futureDate(),
    });
    await service.signup({
      email: 'login@example.com',
      password: 'cherry1206',
      nickname: '로그인',
      inviteCode: 'LOGIN-123456',
    });

    const login = await service.login({
      email: 'login@example.com',
      password: 'cherry1206',
    });
    const refreshed = await service.refresh(login.tokens.refreshToken);

    expect(refreshed.refreshToken).not.toBe(login.tokens.refreshToken);
    await expect(
      service.refresh(login.tokens.refreshToken),
    ).rejects.toMatchObject({ code: 'invalid_refresh_token' });

    await service.logout(refreshed.refreshToken);
    await expect(service.refresh(refreshed.refreshToken)).rejects.toMatchObject(
      { code: 'invalid_refresh_token' },
    );
  });

  it('keeps password reset enumeration-safe and invalidates all sessions after confirm', async () => {
    const repository = createMemoryAuthRepository();
    const service = createAuthService(repository);
    await repository.createInvite({
      code: 'RESET-123456',
      issuedBy: 'admin',
      expiresAt: futureDate(),
    });
    await service.signup({
      email: 'reset@example.com',
      password: 'cherry1206',
      nickname: '리셋',
      inviteCode: 'RESET-123456',
    });
    const login = await service.login({
      email: 'reset@example.com',
      password: 'cherry1206',
    });

    await expect(
      service.requestPasswordReset('missing@example.com'),
    ).resolves.toEqual({ accepted: true });
    const reset = await service.requestPasswordReset('reset@example.com');

    expect(reset.accepted).toBe(true);
    expect(reset.token).toHaveLength(64);
    if (!reset.token) {
      throw new Error('Expected password reset token to exist');
    }
    await service.confirmPasswordReset({
      token: reset.token,
      newPassword: 'newcherry1206',
    });

    await expect(
      service.refresh(login.tokens.refreshToken),
    ).rejects.toMatchObject({ code: 'invalid_refresh_token' });
    await expect(
      service.login({ email: 'reset@example.com', password: 'newcherry1206' }),
    ).resolves.toMatchObject({
      user: { email: 'reset@example.com' },
    });
  });
});

function futureDate() {
  return new Date(Date.now() + 60_000).toISOString();
}

function pastDate() {
  return new Date(Date.now() - 60_000).toISOString();
}
