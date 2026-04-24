import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();

const requiredPaths = [
  'apps/api/wrangler.toml',
  'apps/api/drizzle.config.ts',
  'apps/api/drizzle/0000_initial.sql',
  'apps/api/src/db/schema.ts',
  'apps/api/src/db/client.ts',
  'apps/api/src/lib/password.ts',
  'apps/api/src/lib/rateLimit.ts',
  'apps/api/src/middleware/errorEnvelope.ts',
  'apps/api/src/auth/config.ts',
  'apps/api/src/scripts/seedAdmin.ts',
  'packages/shared-types/src/api.ts',
  'packages/shared-types/src/auth.ts',
  'packages/shared-types/src/profile.ts',
  'packages/shared-types/src/preset.ts',
];

async function assertPathExists(relativePath) {
  await access(path.join(root, relativePath));
}

async function assertFileIncludes(relativePath, snippets) {
  const content = await readFile(path.join(root, relativePath), 'utf8');
  for (const snippet of snippets) {
    if (!content.includes(snippet)) {
      throw new Error(`${relativePath} does not include ${snippet}`);
    }
  }
}

for (const requiredPath of requiredPaths) {
  await assertPathExists(requiredPath);
}

await assertFileIncludes('apps/api/wrangler.toml', [
  'binding = "DB"',
  'compatibility_flags = ["nodejs_compat"]',
]);
await assertFileIncludes('apps/api/src/db/schema.ts', [
  'users',
  'sessions',
  'inviteCodes',
  'presets',
]);
await assertFileIncludes('apps/api/src/middleware/errorEnvelope.ts', [
  'ApiEnvelope',
  'error',
]);
await assertFileIncludes('apps/api/src/lib/rateLimit.ts', [
  'RateLimitDecision',
  'too_many_attempts',
]);
await assertFileIncludes('apps/api/src/lib/password.ts', [
  'hashPassword',
  'verifyPassword',
]);
await assertFileIncludes('apps/api/src/auth/config.ts', [
  'betterAuth',
  'emailAndPassword',
]);
await assertFileIncludes('apps/api/src/scripts/seedAdmin.ts', [
  'ADMIN_EMAIL',
  'ADMIN_INITIAL_PASSWORD',
]);
await assertFileIncludes('packages/shared-types/src/index.ts', [
  'export * from',
  './auth',
]);

console.log('API foundation verification passed');
