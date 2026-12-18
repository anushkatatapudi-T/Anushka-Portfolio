// Start the existing app independently of the terminal that launches it.
// Does not configure credentials or change environment/deployment settings.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const net = require('node:net');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const url = 'http://127.0.0.1:3000/portfolio/api/portfolio/about/';
async function listening() {
  return new Promise(resolve => {
    const socket = net.connect({ host: '127.0.0.1', port: 3000 });
    socket.setTimeout(1500);
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => { socket.destroy(); resolve(false); });
    socket.once('timeout', () => { socket.destroy(); resolve(false); });
  });
}
async function main() {
  if (await listening()) {
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!response.ok || !(await response.json()).name) throw new Error('Port 3000 is occupied, but the portfolio is not healthy. The existing process was not stopped.');
    console.log('Portfolio is already running: http://localhost/portfolio/'); return;
  }
  const logs = path.join(os.tmpdir(), 'anushka-portfolio-local');
  fs.mkdirSync(logs, { recursive: true });
  const stdout = fs.openSync(path.join(logs, 'server.stdout.log'), 'a');
  const stderr = fs.openSync(path.join(logs, 'server.stderr.log'), 'a');
  const server = spawn(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'dev', '--hostname', '127.0.0.1', '--port', '3000'], {
    cwd: root, detached: true, windowsHide: true, stdio: ['ignore', stdout, stderr],
  });
  server.on('error', error => { console.error('Unable to start Next.js:', error.message); process.exitCode = 1; });
  server.unref(); fs.closeSync(stdout); fs.closeSync(stderr);
  console.log(`Starting local Next.js server (launcher PID ${server.pid}). Logs: ${logs}`);
  if (process.argv.includes('--launch-only')) return;
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (response.ok && (await response.json()).name) { console.log('Ready: http://localhost/portfolio/'); return; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  throw new Error(`Next.js did not become ready. Inspect the server logs in ${logs}.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
