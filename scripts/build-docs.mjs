import { execFileSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
execFileSync('npm', ['run', 'build'], {
  cwd: `${root}/website`, stdio: 'inherit',
  env: { ...process.env, DOCUSAURUS_BASE_URL: '/docs/' },
});
rmSync(`${root}/frontend/dist/docs`, { recursive: true, force: true });
cpSync(`${root}/website/build`, `${root}/frontend/dist/docs`, { recursive: true });
