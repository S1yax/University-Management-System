import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const server = fileURLToPath(new URL('../server/', import.meta.url));
const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));

let stopping = false;
let restartTimer;
let backend;
let failures = 0;
const frontend = spawn(process.execPath, [vite, ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
});

function stop(code) {
  if (stopping) return;
  stopping = true;
  clearTimeout(restartTimer);
  backend?.kill();
  frontend.kill();
  process.exitCode = code;
}

function startBackend() {
  const startedAt = Date.now();
  backend = spawn(process.execPath, ['src/index.js'], { cwd: server, stdio: 'inherit' });
  backend.once('error', (error) => {
    console.error('[dev] Could not start the API:', error.message);
    stop(1);
  });
  backend.once('exit', (code, signal) => {
    if (stopping) return;
    if (Date.now() - startedAt >= 60_000) failures = 0;
    const delay = Math.min(30, 2 ** failures++);
    console.error('[dev] API stopped (%s). Restarting in %s seconds.', signal ?? code, delay);
    restartTimer = setTimeout(startBackend, delay * 1000);
  });
}

frontend.once('error', (error) => {
  console.error('[dev] Could not start Vite:', error.message);
  stop(1);
});
frontend.once('exit', (code) => stop(code ?? 1));
process.once('SIGINT', () => stop(0));
process.once('SIGTERM', () => stop(0));
startBackend();
