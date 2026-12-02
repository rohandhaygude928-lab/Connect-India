import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const mode = process.argv[2];
if (mode !== 'dev' && mode !== 'preview') {
  throw new Error('Expected the Vite mode "dev" or "preview".');
}

const authEntry = resolve(root, 'server', 'admin-auth.js');
const viteEntry = resolve(root, 'node_modules', 'vite', 'bin', 'vite.js');
const authServer = spawn(process.execPath, [authEntry], {
  cwd: root,
  env: process.env,
  stdio: 'inherit',
});
const viteServer = spawn(process.execPath, [viteEntry, mode, ...process.argv.slice(3)], {
  cwd: root,
  env: process.env,
  stdio: 'inherit',
});
const children = [authServer, viteServer];
let stopping = false;

function stop(exitCode) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill();
  }
}

for (const child of children) {
  child.on('error', error => {
    console.error('Could not start the local CONNECT INDIA service.', error);
    stop(1);
  });
  child.on('exit', code => {
    if (!stopping) stop(code || 0);
  });
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
