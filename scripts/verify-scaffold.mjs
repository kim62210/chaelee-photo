import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();

const requiredPaths = [
  'package.json',
  'pnpm-workspace.yaml',
  'biome.json',
  '.env.example',
  '.github/workflows/ci.yml',
  '.husky/pre-commit',
  'apps/web/package.json',
  'apps/web/index.html',
  'apps/web/src/App.tsx',
  'apps/web/src/main.tsx',
  'apps/web/src/index.css',
  'apps/web/src/components/ui/dialog.tsx',
  'apps/web/src/components/ui/slider.tsx',
  'apps/web/src/components/ui/select.tsx',
  'apps/web/src/components/ui/tabs.tsx',
  'apps/web/src/components/ui/toggle.tsx',
  'apps/web/src/App.test.tsx',
  'apps/api/package.json',
  'packages/shared-types/package.json',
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

await assertFileIncludes('pnpm-workspace.yaml', ['apps/*', 'packages/*']);
await assertFileIncludes('package.json', [
  '"lint"',
  '"typecheck"',
  '"test"',
  '"build"',
]);
await assertFileIncludes('apps/web/tsconfig.json', [
  '"strict": true',
  '"moduleResolution": "bundler"',
]);
await assertFileIncludes('apps/web/src/index.css', [
  '@import "tailwindcss";',
  '--color-primary: #e91e8c',
]);
await assertFileIncludes('biome.json', ['"formatter"', '"linter"']);
await assertFileIncludes('apps/web/vitest.config.ts', [
  'jsdom',
  '@vitejs/plugin-react',
]);

console.log('Scaffold verification passed');
