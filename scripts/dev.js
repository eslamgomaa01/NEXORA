/**
 * AuraCommerce Enterprise - Concurrent Development Runner
 * Spawns both backend (Express on port 5000) and frontend (Next.js on port 3000)
 */
const { spawn } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

console.log('\x1b[36m%s\x1b[0m', '================================================');
console.log('\x1b[36m%s\x1b[0m', '   Starting AuraCommerce Enterprise Platform    ');
console.log('\x1b[36m%s\x1b[0m', '   Backend: http://localhost:5000               ');
console.log('\x1b[36m%s\x1b[0m', '   Frontend: http://localhost:3000              ');
console.log('\x1b[36m%s\x1b[0m', '================================================\n');

// Start Backend
const backend = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(rootDir, 'backend'),
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, PORT: process.env.PORT || '5000' }
});

// Start Frontend
const frontend = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(rootDir, 'frontend'),
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, PORT: '3000' }
});

const cleanup = () => {
  console.log('\n\x1b[33m%s\x1b[0m', 'Shutting down AuraCommerce services...');
  if (backend.pid) backend.kill();
  if (frontend.pid) frontend.kill();
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
