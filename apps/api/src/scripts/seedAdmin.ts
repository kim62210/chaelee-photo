import type { DbClient } from '../db/client';
import { users } from '../db/schema';
import { hashPassword } from '../lib/password';

export type SeedAdminEnv = {
  ADMIN_EMAIL?: string;
  ADMIN_INITIAL_PASSWORD?: string;
};

export async function seedAdmin(db: DbClient, env: SeedAdminEnv) {
  const email = env.ADMIN_EMAIL;
  const password = env.ADMIN_INITIAL_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD are required');
  }

  const passwordHash = await hashPassword(password);

  await db
    .insert(users)
    .values({
      id: crypto.randomUUID(),
      email,
      passwordHash,
      nickname: '관리자',
      role: 'admin',
      status: 'active',
    })
    .onConflictDoNothing({ target: users.email });
}
