import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const frontendDir = path.join(rootDir, 'frontend');

const isWindows = process.platform === 'win32';
const venvPython = isWindows
  ? path.join(backendDir, '.venv', 'Scripts', 'python.exe')
  : path.join(backendDir, '.venv', 'bin', 'python');

const pythonBin = fs.existsSync(venvPython) ? venvPython : 'python';

console.log('Starting College Admission Portal (Python Backend + React Frontend)...');

const backend = spawn(pythonBin, ['run.py'], {
  cwd: backendDir,
  stdio: 'inherit',
  shell: isWindows
});

const frontend = spawn(isWindows ? 'npm.cmd' : 'npm', ['run', 'dev'], {
  cwd: frontendDir,
  stdio: 'inherit',
  shell: isWindows
});

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

backend.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`Python backend exited with code ${code}`);
    frontend.kill();
    process.exit(code);
  }
});

frontend.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`React frontend exited with code ${code}`);
    backend.kill();
    process.exit(code);
  }
});
