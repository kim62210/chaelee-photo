import type { UserProfile } from '@chaelee/shared-types';
import { type Context, Hono } from 'hono';
import { createAuthService } from './auth/authService';
import { createMemoryAuthRepository } from './auth/memoryAuthRepository';
import {
  type AuthRepository,
  AuthServiceError,
  type StoredUser,
} from './auth/types';
import type { ApiEnv } from './env';
import {
  decideRateLimit,
  nextRateLimitBucket,
  type RateLimitBucket,
} from './lib/rateLimit';
import {
  ApiError,
  errorEnvelope,
  successEnvelope,
} from './middleware/errorEnvelope';

const authStatusByCode = {
  invite_expired: 400,
  invite_already_used: 400,
  invite_invalid: 400,
  email_already_exists: 409,
  weak_password: 400,
  invalid_credentials: 401,
  account_suspended: 403,
  invalid_refresh_token: 401,
  refresh_token_expired: 401,
  invalid_reset_token: 400,
} as const;

export function createApiApp(
  repository: AuthRepository = createMemoryAuthRepository(),
  options: { allowedOrigins?: string[] } = {},
) {
  const app = new Hono<ApiEnv>();
  const authService = createAuthService(repository);
  const loginRateLimits = new Map<string, RateLimitBucket>();
  const inviteRateLimits = new Map<string, RateLimitBucket>();

  app.use('*', async (context, next) => {
    const origin = context.req.header('origin');
    if (origin && options.allowedOrigins?.includes(origin)) {
      context.header('Access-Control-Allow-Origin', origin);
      context.header('Vary', 'Origin');
      context.header('Access-Control-Allow-Credentials', 'true');
      context.header(
        'Access-Control-Allow-Headers',
        'content-type, authorization, x-user-id',
      );
      context.header(
        'Access-Control-Allow-Methods',
        'GET,POST,PATCH,DELETE,OPTIONS',
      );
    }

    if (context.req.method === 'OPTIONS') {
      return context.body(null, 204);
    }

    await next();
  });

  app.onError((error, context) => {
    if (error instanceof ApiError) {
      return context.json(
        errorEnvelope(error.code, error.detail),
        error.status,
      );
    }

    return context.json(
      errorEnvelope('internal_error', 'Unexpected server error'),
      500,
    );
  });

  app.get('/health', (context) => context.json(successEnvelope({ ok: true })));

  app.post('/api/v1/auth/signup', async (context) => {
    enforceRateLimit(context, inviteRateLimits, 5, 60 * 60 * 1000);
    const body = await context.req.json();
    const result = await mapAuthError(
      () => authService.signup(body),
      (error) => {
        if (error.code === 'invite_invalid') {
          recordRateLimit(context, inviteRateLimits, 5, 60 * 60 * 1000);
        }
      },
    );
    return context.json(successEnvelope(result), 201);
  });

  app.post('/api/v1/auth/login', async (context) => {
    enforceRateLimit(context, loginRateLimits, 10, 15 * 60 * 1000);
    const body = await context.req.json();
    const result = await mapAuthError(
      () => authService.login(body),
      (error) => {
        if (error.code === 'invalid_credentials') {
          recordRateLimit(context, loginRateLimits, 10, 60 * 1000);
        }
      },
    );
    return context.json(successEnvelope(result));
  });

  app.post('/api/v1/auth/refresh', async (context) => {
    const { refreshToken } = await context.req.json<{ refreshToken: string }>();
    const result = await mapAuthError(() => authService.refresh(refreshToken));
    return context.json(successEnvelope(result));
  });

  app.post('/api/v1/auth/logout', async (context) => {
    const { refreshToken } = await context.req.json<{ refreshToken: string }>();
    await mapAuthError(() => authService.logout(refreshToken));
    return context.body(null, 204);
  });

  app.post('/api/v1/auth/password/reset', async (context) => {
    const { email } = await context.req.json<{ email: string }>();
    await authService.requestPasswordReset(email);
    return context.json(successEnvelope({ accepted: true }), 202);
  });

  app.post('/api/v1/auth/password/confirm', async (context) => {
    const body = await context.req.json();
    await mapAuthError(() => authService.confirmPasswordReset(body));
    return context.body(null, 204);
  });

  app.get('/api/v1/me', async (context) => {
    const user = await requireUser(context, repository);
    return context.json(successEnvelope(toProfile(user)));
  });

  app.patch('/api/v1/me', async (context) => {
    const user = await requireUser(context, repository);
    const body = await context.req.json<{ nickname?: string }>();

    if (
      !body.nickname ||
      body.nickname.length < 2 ||
      body.nickname.length > 20
    ) {
      throw new ApiError(400, 'invalid_nickname', 'invalid_nickname');
    }

    const updated = await repository.updateNickname(user.id, body.nickname);
    if (!updated) {
      throw new ApiError(404, 'user_not_found', 'user_not_found');
    }

    return context.json(successEnvelope(toProfile(updated)));
  });

  app.delete('/api/v1/me', async (context) => {
    const user = await requireUser(context, repository);
    if (user.role === 'admin' && (await repository.countAdmins()) === 1) {
      throw new ApiError(
        409,
        'last_admin_cannot_delete',
        'last_admin_cannot_delete',
      );
    }

    await repository.deleteUser(user.id);
    return context.body(null, 204);
  });

  app.get('/api/v1/admin/invites', async (context) => {
    await requireAdmin(context, repository);
    const invites = await repository.listInvites();
    return context.json(successEnvelope(invites));
  });

  app.post('/api/v1/admin/invites', async (context) => {
    const admin = await requireAdmin(context, repository);
    const body = await context.req.json<{ expiresInDays?: number }>();
    const code = generateInviteCode();
    const expiresInDays = body.expiresInDays ?? 7;
    const invite = await repository.createInvite({
      code,
      issuedBy: admin.id,
      expiresAt: new Date(
        Date.now() + expiresInDays * 24 * 60 * 60 * 1000,
      ).toISOString(),
    });
    return context.json(successEnvelope(invite), 201);
  });

  return app;
}

async function mapAuthError<T>(
  operation: () => Promise<T>,
  onError?: (error: AuthServiceError) => void,
) {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof AuthServiceError) {
      onError?.(error);
      throw new ApiError(authStatusByCode[error.code], error.code, error.code);
    }
    throw error;
  }
}

function enforceRateLimit(
  context: Context<ApiEnv>,
  buckets: Map<string, RateLimitBucket>,
  limit: number,
  blockMs: number,
) {
  const key = rateLimitKey(context);
  const decision = decideRateLimit(
    buckets.get(key),
    Date.now(),
    limit,
    blockMs,
  );
  if (!decision.allowed) {
    throw new ApiError(
      429,
      decision.code ?? 'too_many_attempts',
      'too_many_attempts',
    );
  }
}

function recordRateLimit(
  context: Context<ApiEnv>,
  buckets: Map<string, RateLimitBucket>,
  limit: number,
  windowMs: number,
) {
  const key = rateLimitKey(context);
  const current = buckets.get(key);
  const nextCount =
    !current || current.resetAt <= Date.now() ? 1 : current.count + 1;
  buckets.set(
    key,
    nextRateLimitBucket(current, Date.now(), windowMs, nextCount >= limit),
  );
}

function rateLimitKey(context: Context<ApiEnv>) {
  return context.req.header('x-forwarded-for') ?? 'unknown';
}

async function requireUser(
  context: Context<ApiEnv>,
  repository: AuthRepository,
) {
  const userId = context.req.header('x-user-id');
  if (!userId) {
    throw new ApiError(401, 'unauthorized', 'unauthorized');
  }

  const user = await repository.findUserById(userId);
  if (!user) {
    throw new ApiError(401, 'unauthorized', 'unauthorized');
  }

  return user;
}

async function requireAdmin(
  context: Context<ApiEnv>,
  repository: AuthRepository,
) {
  const user = await requireUser(context, repository);
  if (user.role !== 'admin') {
    throw new ApiError(403, 'forbidden', 'forbidden');
  }

  return user;
}

function toProfile(user: StoredUser): UserProfile {
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    status: user.status,
  };
}

function generateInviteCode() {
  return `CHERRY-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}
