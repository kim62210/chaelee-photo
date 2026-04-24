import type {
  AuthRepository,
  CreateInviteInput,
  StoredInvite,
  StoredPasswordReset,
  StoredSession,
  StoredUser,
} from './types';

export function createMemoryAuthRepository(): AuthRepository {
  const users = new Map<string, StoredUser>();
  const invites = new Map<string, StoredInvite>();
  const sessions = new Map<string, StoredSession>();
  const passwordResets = new Map<string, StoredPasswordReset>();

  return {
    async createInvite(input: CreateInviteInput) {
      const invite = { ...input, usedBy: null };
      invites.set(input.code, invite);
      return invite;
    },
    async findInvite(code: string) {
      return invites.get(code) ?? null;
    },
    async listInvites() {
      return [...invites.values()];
    },
    async markInviteUsed(code: string, userId: string) {
      const invite = invites.get(code);
      if (invite) {
        invites.set(code, { ...invite, usedBy: userId });
      }
    },
    async findUserByEmail(email: string) {
      return [...users.values()].find((user) => user.email === email) ?? null;
    },
    async findUserById(id: string) {
      return users.get(id) ?? null;
    },
    async createUser(user: StoredUser) {
      users.set(user.id, user);
      return user;
    },
    async updateNickname(userId: string, nickname: string) {
      const user = users.get(userId);
      if (!user) {
        return null;
      }

      const nextUser = { ...user, nickname };
      users.set(userId, nextUser);
      return nextUser;
    },
    async countAdmins() {
      return [...users.values()].filter((user) => user.role === 'admin').length;
    },
    async deleteUser(userId: string) {
      users.delete(userId);
      for (const [token, session] of sessions) {
        if (session.userId === userId) {
          sessions.delete(token);
        }
      }
    },
    async updateLastLogin(userId: string, at: string) {
      const user = users.get(userId);
      if (user) {
        users.set(userId, { ...user, lastLoginAt: at });
      }
    },
    async updatePassword(userId: string, passwordHash: string) {
      const user = users.get(userId);
      if (user) {
        users.set(userId, { ...user, passwordHash });
      }
    },
    async createSession(session: StoredSession) {
      sessions.set(session.refreshToken, session);
    },
    async findSession(refreshToken: string) {
      return sessions.get(refreshToken) ?? null;
    },
    async revokeSession(refreshToken: string) {
      const session = sessions.get(refreshToken);
      if (session) {
        sessions.set(refreshToken, {
          ...session,
          revokedAt: new Date().toISOString(),
        });
      }
    },
    async revokeUserSessions(userId: string) {
      for (const [token, session] of sessions) {
        if (session.userId === userId) {
          sessions.set(token, {
            ...session,
            revokedAt: new Date().toISOString(),
          });
        }
      }
    },
    async createPasswordReset(reset: StoredPasswordReset) {
      passwordResets.set(reset.token, reset);
    },
    async findPasswordReset(token: string) {
      return passwordResets.get(token) ?? null;
    },
    async consumePasswordReset(token: string) {
      passwordResets.delete(token);
    },
  };
}
