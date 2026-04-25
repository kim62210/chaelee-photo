import type {
  ApiEnvelope,
  AuthResponse,
  AuthTokens,
} from '@chaelee/shared-types';
import { describe, expect, it } from 'vitest';
import { createApiApp } from './app';
import { createMemoryAuthRepository } from './auth/memoryAuthRepository';
import { hashPassword } from './lib/password';

describe('auth routes', () => {
  it('allows only configured frontend origins through CORS', async () => {
    const app = createApiApp(createMemoryAuthRepository(), {
      allowedOrigins: ['https://chaelee-photo.pages.dev'],
    });

    const allowed = await app.request('/health', {
      headers: { origin: 'https://chaelee-photo.pages.dev' },
    });
    const blocked = await app.request('/health', {
      headers: { origin: 'https://evil.example.com' },
    });

    expect(allowed.headers.get('access-control-allow-origin')).toBe(
      'https://chaelee-photo.pages.dev',
    );
    expect(blocked.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('supports signup, login, refresh, and logout through HTTP routes', async () => {
    const repository = createMemoryAuthRepository();
    await repository.createInvite({
      code: 'HTTP-123456',
      issuedBy: 'admin',
      expiresAt: futureDate(),
    });
    const app = createApiApp(repository);

    const signup = await app.request('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'http@example.com',
        password: 'cherry1206',
        nickname: 'HTTP친구',
        inviteCode: 'HTTP-123456',
      }),
    });

    expect(signup.status).toBe(201);
    const signupBody = (await signup.json()) as ApiEnvelope<AuthResponse>;
    if (!signupBody.data) {
      throw new Error('Expected signup response data');
    }
    expect(signupBody.data.user.email).toBe('http@example.com');

    const login = await app.request('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'http@example.com',
        password: 'cherry1206',
      }),
    });
    const loginBody = (await login.json()) as ApiEnvelope<AuthResponse>;
    if (!loginBody.data) {
      throw new Error('Expected login response data');
    }

    expect(login.status).toBe(200);
    expect(loginBody.data.tokens.refreshToken).toHaveLength(64);

    const refresh = await app.request('/api/v1/auth/refresh', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        refreshToken: loginBody.data.tokens.refreshToken,
      }),
    });
    const refreshBody = (await refresh.json()) as ApiEnvelope<AuthTokens>;
    if (!refreshBody.data) {
      throw new Error('Expected refresh response data');
    }

    expect(refresh.status).toBe(200);
    expect(refreshBody.data.refreshToken).not.toBe(
      loginBody.data.tokens.refreshToken,
    );

    const logout = await app.request('/api/v1/auth/logout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken: refreshBody.data.refreshToken }),
    });

    expect(logout.status).toBe(204);
  });

  it('returns spec error envelopes for invalid auth input', async () => {
    const repository = createMemoryAuthRepository();
    const app = createApiApp(repository);

    const response = await app.request('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'missing@example.com',
        password: 'wrong1206',
      }),
    });
    const body = (await response.json()) as ApiEnvelope<never>;
    if (!body.error) {
      throw new Error('Expected error envelope');
    }

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('invalid_credentials');
  });

  it('supports me profile read/update/delete and blocks deleting the last admin', async () => {
    const repository = createMemoryAuthRepository();
    const app = createApiApp(repository);

    const user = await repository.createUser({
      id: 'user-1',
      email: 'me@example.com',
      nickname: '내프로필',
      passwordHash: 'hash',
      role: 'user',
      status: 'active',
      createdAt: futureDate(),
      lastLoginAt: null,
    });

    const me = await app.request('/api/v1/me', {
      headers: { 'x-user-id': user.id },
    });

    expect(me.status).toBe(200);

    const update = await app.request('/api/v1/me', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', 'x-user-id': user.id },
      body: JSON.stringify({ nickname: '새닉네임' }),
    });

    expect(update.status).toBe(200);

    const deleteResponse = await app.request('/api/v1/me', {
      method: 'DELETE',
      headers: { 'x-user-id': user.id },
    });

    expect(deleteResponse.status).toBe(204);

    const admin = await repository.createUser({
      id: 'admin-1',
      email: 'admin@example.com',
      nickname: '관리자',
      passwordHash: 'hash',
      role: 'admin',
      status: 'active',
      createdAt: futureDate(),
      lastLoginAt: null,
    });

    const lastAdminDelete = await app.request('/api/v1/me', {
      method: 'DELETE',
      headers: { 'x-user-id': admin.id },
    });
    const lastAdminBody = (await lastAdminDelete.json()) as ApiEnvelope<never>;
    if (!lastAdminBody.error) {
      throw new Error('Expected last admin delete error');
    }

    expect(lastAdminDelete.status).toBe(409);
    expect(lastAdminBody.error.code).toBe('last_admin_cannot_delete');
  });

  it('supports admin invite creation/list and blocks non-admin access', async () => {
    const repository = createMemoryAuthRepository();
    const app = createApiApp(repository);

    const admin = await repository.createUser({
      id: 'admin-2',
      email: 'admin2@example.com',
      nickname: '관리자2',
      passwordHash: 'hash',
      role: 'admin',
      status: 'active',
      createdAt: futureDate(),
      lastLoginAt: null,
    });
    const user = await repository.createUser({
      id: 'user-2',
      email: 'user2@example.com',
      nickname: '유저2',
      passwordHash: 'hash',
      role: 'user',
      status: 'active',
      createdAt: futureDate(),
      lastLoginAt: null,
    });

    const createInvite = await app.request('/api/v1/admin/invites', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-user-id': admin.id },
      body: JSON.stringify({ expiresInDays: 7 }),
    });
    const createInviteBody = (await createInvite.json()) as ApiEnvelope<{
      code: string;
    }>;
    if (!createInviteBody.data) {
      throw new Error('Expected invite data');
    }

    expect(createInvite.status).toBe(201);
    expect(createInviteBody.data.code.length).toBeGreaterThanOrEqual(12);

    const listInvites = await app.request('/api/v1/admin/invites', {
      headers: { 'x-user-id': admin.id },
    });
    const listInvitesBody = (await listInvites.json()) as ApiEnvelope<
      Array<{ code: string }>
    >;
    if (!listInvitesBody.data) {
      throw new Error('Expected invite list');
    }

    expect(listInvites.status).toBe(200);
    expect(listInvitesBody.data).toHaveLength(1);

    const forbidden = await app.request('/api/v1/admin/invites', {
      headers: { 'x-user-id': user.id },
    });
    const forbiddenBody = (await forbidden.json()) as ApiEnvelope<never>;
    if (!forbiddenBody.error) {
      throw new Error('Expected forbidden envelope');
    }

    expect(forbidden.status).toBe(403);
    expect(forbiddenBody.error.code).toBe('forbidden');
  });

  it('rate-limits repeated login failures by IP', async () => {
    const repository = createMemoryAuthRepository();
    const app = createApiApp(repository);

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await app.request('/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-forwarded-for': '10.0.0.1',
        },
        body: JSON.stringify({
          email: 'missing@example.com',
          password: 'wrong1206',
        }),
      });

      expect(response.status).toBe(401);
    }

    const blocked = await app.request('/api/v1/auth/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': '10.0.0.1',
      },
      body: JSON.stringify({
        email: 'missing@example.com',
        password: 'wrong1206',
      }),
    });
    const blockedBody = (await blocked.json()) as ApiEnvelope<never>;
    if (!blockedBody.error) {
      throw new Error('Expected blocked login envelope');
    }

    expect(blocked.status).toBe(429);
    expect(blockedBody.error.code).toBe('too_many_attempts');
  });

  it('rate-limits invalid invite brute force by IP on signup', async () => {
    const repository = createMemoryAuthRepository();
    const app = createApiApp(repository);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await app.request('/api/v1/auth/signup', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-forwarded-for': '10.0.0.2',
        },
        body: JSON.stringify({
          email: `friend${attempt}@example.com`,
          password: 'cherry1206',
          nickname: `친구${attempt}`,
          inviteCode: 'WRONG-INVITE',
        }),
      });

      expect(response.status).toBe(400);
    }

    const blocked = await app.request('/api/v1/auth/signup', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': '10.0.0.2',
      },
      body: JSON.stringify({
        email: 'blocked@example.com',
        password: 'cherry1206',
        nickname: '막힘',
        inviteCode: 'WRONG-INVITE',
      }),
    });
    const blockedBody = (await blocked.json()) as ApiEnvelope<never>;
    if (!blockedBody.error) {
      throw new Error('Expected blocked signup envelope');
    }

    expect(blocked.status).toBe(429);
    expect(blockedBody.error.code).toBe('too_many_attempts');
  });

  it('keeps password reset responses uniform to prevent email enumeration', async () => {
    const repository = createMemoryAuthRepository();
    const app = createApiApp(repository);

    const response = await app.request('/api/v1/auth/password/reset', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'missing@example.com' }),
    });
    const body = (await response.json()) as ApiEnvelope<{ accepted: true }>;

    expect(response.status).toBe(202);
    expect(body.data).toEqual({ accepted: true });
    expect(body.error).toBeNull();
  });

  it('supports preset CRUD with type limit enforcement', async () => {
    const repository = createMemoryAuthRepository();
    const app = createApiApp(repository);
    const user = await repository.createUser({
      id: 'preset-user',
      email: 'preset@example.com',
      nickname: '프리셋유저',
      passwordHash: 'hash',
      role: 'user',
      status: 'active',
      createdAt: futureDate(),
      lastLoginAt: null,
    });

    const create = await app.request('/api/v1/presets', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-user-id': user.id },
      body: JSON.stringify({
        type: 'filter',
        name: '내 기본',
        data: { bright: 110 },
      }),
    });
    const createBody = (await create.json()) as ApiEnvelope<{ id: string }>;
    if (!createBody.data) {
      throw new Error('Expected created preset');
    }

    expect(create.status).toBe(201);

    const list = await app.request('/api/v1/presets?type=filter', {
      headers: { 'x-user-id': user.id },
    });
    const listBody = (await list.json()) as ApiEnvelope<
      Array<{ name: string }>
    >;

    expect(list.status).toBe(200);
    expect(listBody.data?.[0].name).toBe('내 기본');

    const update = await app.request(`/api/v1/presets/${createBody.data.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', 'x-user-id': user.id },
      body: JSON.stringify({ name: '수정', data: { bright: 90 } }),
    });
    const updateBody = (await update.json()) as ApiEnvelope<{ name: string }>;

    expect(update.status).toBe(200);
    expect(updateBody.data?.name).toBe('수정');

    const deleteResponse = await app.request(
      `/api/v1/presets/${createBody.data.id}`,
      { method: 'DELETE', headers: { 'x-user-id': user.id } },
    );

    expect(deleteResponse.status).toBe(204);

    for (let index = 0; index < 50; index += 1) {
      const response = await app.request('/api/v1/presets', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({
          type: 'text',
          name: `텍스트${index}`,
          data: { font: 'Pretendard' },
        }),
      });
      expect(response.status).toBe(201);
    }

    const limit = await app.request('/api/v1/presets', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-user-id': user.id },
      body: JSON.stringify({
        type: 'text',
        name: '초과',
        data: { font: 'Pretendard' },
      }),
    });
    const limitBody = (await limit.json()) as ApiEnvelope<never>;

    expect(limit.status).toBe(409);
    expect(limitBody.error?.code).toBe('preset_limit_reached');
  });

  it('logs session device metadata and exposes it to admins', async () => {
    const repository = createMemoryAuthRepository();
    const app = createApiApp(repository);
    const admin = await repository.createUser({
      id: 'admin-session-user',
      email: 'admin-session@example.com',
      nickname: '관리자',
      passwordHash: await hashPassword('Password123!'),
      role: 'admin',
      status: 'active',
      createdAt: futureDate(),
      lastLoginAt: null,
    });

    await app.request('/api/v1/auth/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'Vitest Browser',
        'x-forwarded-for': '203.0.113.7',
      },
      body: JSON.stringify({
        email: 'admin-session@example.com',
        password: 'Password123!',
      }),
    });

    const response = await app.request('/api/v1/admin/sessions', {
      headers: { 'x-user-id': admin.id },
    });
    const body = (await response.json()) as ApiEnvelope<
      Array<{ userAgent: string | null; ip: string | null }>
    >;

    expect(response.status).toBe(200);
    expect(body.data?.[0]).toMatchObject({
      userAgent: 'Vitest Browser',
      ip: '203.0.113.7',
    });
  });
});

function futureDate() {
  return new Date(Date.now() + 60_000).toISOString();
}
