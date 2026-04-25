import type {
  AuthResponse,
  AuthTokens,
  AuthUser,
  LoginRequest,
  SignupRequest,
} from '@chaelee/shared-types';
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from '../lib/password';
import type {
  AuthRepository,
  AuthService,
  SessionMetadata,
  StoredUser,
} from './types';
import { AuthServiceError } from './types';

const accessTokenTtlMs = 15 * 60 * 1000;
const refreshTokenTtlMs = 30 * 24 * 60 * 60 * 1000;
const passwordResetTtlMs = 60 * 60 * 1000;

export function createAuthService(repository: AuthRepository): AuthService {
  return {
    async signup(input: SignupRequest, metadata?: SessionMetadata) {
      if (!validatePasswordStrength(input.password)) {
        throw new AuthServiceError('weak_password');
      }

      const existingUser = await repository.findUserByEmail(input.email);
      if (existingUser) {
        throw new AuthServiceError('email_already_exists');
      }

      const invite = await repository.findInvite(input.inviteCode);
      if (!invite) {
        throw new AuthServiceError('invite_invalid');
      }
      if (invite.usedBy) {
        throw new AuthServiceError('invite_already_used');
      }
      if (new Date(invite.expiresAt).getTime() < Date.now()) {
        throw new AuthServiceError('invite_expired');
      }

      const now = new Date().toISOString();
      const user: StoredUser = {
        id: crypto.randomUUID(),
        email: input.email,
        nickname: input.nickname,
        passwordHash: await hashPassword(input.password),
        role: 'user',
        status: 'active',
        createdAt: now,
        lastLoginAt: now,
      };

      await repository.createUser(user);
      await repository.markInviteUsed(invite.code, user.id);

      return issueAuthResponse(repository, user, metadata);
    },
    async login(input: LoginRequest, metadata?: SessionMetadata) {
      const user = await repository.findUserByEmail(input.email);
      if (!user) {
        throw new AuthServiceError('invalid_credentials');
      }
      if (user.status === 'suspended') {
        throw new AuthServiceError('account_suspended');
      }

      const verified = await verifyPassword(user.passwordHash, input.password);
      if (!verified) {
        throw new AuthServiceError('invalid_credentials');
      }

      await repository.updateLastLogin(user.id, new Date().toISOString());
      return issueAuthResponse(
        repository,
        {
          ...user,
          lastLoginAt: new Date().toISOString(),
        },
        metadata,
      );
    },
    async refresh(refreshToken: string) {
      const session = await repository.findSession(refreshToken);
      if (!session || session.revokedAt) {
        throw new AuthServiceError('invalid_refresh_token');
      }
      if (new Date(session.expiresAt).getTime() < Date.now()) {
        throw new AuthServiceError('refresh_token_expired');
      }

      await repository.revokeSession(refreshToken);
      const tokens = createTokens();
      await repository.createSession({
        refreshToken: tokens.refreshToken,
        userId: session.userId,
        expiresAt: new Date(Date.now() + refreshTokenTtlMs).toISOString(),
        revokedAt: null,
        userAgent: session.userAgent,
        ip: session.ip,
        createdAt: new Date().toISOString(),
      });

      return tokens;
    },
    async logout(refreshToken: string) {
      await repository.revokeSession(refreshToken);
    },
    async requestPasswordReset(email: string) {
      const user = await repository.findUserByEmail(email);
      if (!user) {
        return { accepted: true };
      }

      const token = randomToken();
      await repository.createPasswordReset({
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + passwordResetTtlMs).toISOString(),
      });

      return { accepted: true, token };
    },
    async confirmPasswordReset(input: { token: string; newPassword: string }) {
      if (!validatePasswordStrength(input.newPassword)) {
        throw new AuthServiceError('weak_password');
      }

      const reset = await repository.findPasswordReset(input.token);
      if (!reset || new Date(reset.expiresAt).getTime() < Date.now()) {
        throw new AuthServiceError('invalid_reset_token');
      }

      await repository.updatePassword(
        reset.userId,
        await hashPassword(input.newPassword),
      );
      await repository.revokeUserSessions(reset.userId);
      await repository.consumePasswordReset(input.token);
    },
  };
}

async function issueAuthResponse(
  repository: AuthRepository,
  user: StoredUser,
  metadata?: SessionMetadata,
): Promise<AuthResponse> {
  const tokens = createTokens();
  await repository.createSession({
    refreshToken: tokens.refreshToken,
    userId: user.id,
    expiresAt: new Date(Date.now() + refreshTokenTtlMs).toISOString(),
    revokedAt: null,
    userAgent: metadata?.userAgent ?? null,
    ip: metadata?.ip ?? null,
    createdAt: new Date().toISOString(),
  });

  return {
    user: toAuthUser(user),
    tokens,
  };
}

function toAuthUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    status: user.status,
    role: user.role,
  };
}

function createTokens(): AuthTokens {
  return {
    accessToken: randomToken(),
    refreshToken: randomToken(),
  };
}

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export const tokenTtl = {
  accessTokenTtlMs,
  refreshTokenTtlMs,
};
