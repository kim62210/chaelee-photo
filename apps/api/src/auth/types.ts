import type {
  AuthResponse,
  AuthTokens,
  AuthUser,
  CreatePresetRequest,
  LoginRequest,
  PresetRecord,
  SignupRequest,
} from '@chaelee/shared-types';

export type AuthServiceErrorCode =
  | 'invite_expired'
  | 'invite_already_used'
  | 'invite_invalid'
  | 'email_already_exists'
  | 'weak_password'
  | 'invalid_credentials'
  | 'account_suspended'
  | 'invalid_refresh_token'
  | 'refresh_token_expired'
  | 'invalid_reset_token';

export class AuthServiceError extends Error {
  constructor(public readonly code: AuthServiceErrorCode) {
    super(code);
  }
}

export type StoredUser = AuthUser & {
  passwordHash: string;
  createdAt: string;
  lastLoginAt: string | null;
};

export type StoredInvite = {
  code: string;
  issuedBy: string;
  usedBy: string | null;
  expiresAt: string;
};

export type StoredSession = {
  refreshToken: string;
  userId: string;
  expiresAt: string;
  revokedAt: string | null;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
};

export type SessionMetadata = {
  userAgent: string | null;
  ip: string | null;
};

export type StoredPasswordReset = {
  token: string;
  userId: string;
  expiresAt: string;
};

export type CreateInviteInput = {
  code: string;
  issuedBy: string;
  expiresAt: string;
};

export type AuthRepository = {
  createInvite(input: CreateInviteInput): Promise<StoredInvite>;
  findInvite(code: string): Promise<StoredInvite | null>;
  listInvites(): Promise<StoredInvite[]>;
  markInviteUsed(code: string, userId: string): Promise<void>;
  findUserByEmail(email: string): Promise<StoredUser | null>;
  findUserById(id: string): Promise<StoredUser | null>;
  createUser(user: StoredUser): Promise<StoredUser>;
  updateNickname(userId: string, nickname: string): Promise<StoredUser | null>;
  countAdmins(): Promise<number>;
  deleteUser(userId: string): Promise<void>;
  updateLastLogin(userId: string, at: string): Promise<void>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
  createSession(session: StoredSession): Promise<void>;
  findSession(refreshToken: string): Promise<StoredSession | null>;
  listSessions(): Promise<StoredSession[]>;
  revokeSession(refreshToken: string): Promise<void>;
  revokeUserSessions(userId: string): Promise<void>;
  createPasswordReset(reset: StoredPasswordReset): Promise<void>;
  findPasswordReset(token: string): Promise<StoredPasswordReset | null>;
  consumePasswordReset(token: string): Promise<void>;
  listPresets(
    userId: string,
    type?: PresetRecord['type'],
  ): Promise<PresetRecord[]>;
  createPreset(input: PresetRecord): Promise<PresetRecord>;
  updatePreset(
    userId: string,
    id: string,
    input: Partial<CreatePresetRequest>,
  ): Promise<PresetRecord | null>;
  deletePreset(userId: string, id: string): Promise<void>;
  countPresetsByType(
    userId: string,
    type: PresetRecord['type'],
  ): Promise<number>;
};

export type AuthService = {
  signup(
    input: SignupRequest,
    metadata?: SessionMetadata,
  ): Promise<AuthResponse>;
  login(input: LoginRequest, metadata?: SessionMetadata): Promise<AuthResponse>;
  refresh(refreshToken: string): Promise<AuthTokens>;
  logout(refreshToken: string): Promise<void>;
  requestPasswordReset(
    email: string,
  ): Promise<{ accepted: true; token?: string }>;
  confirmPasswordReset(input: {
    token: string;
    newPassword: string;
  }): Promise<void>;
};
