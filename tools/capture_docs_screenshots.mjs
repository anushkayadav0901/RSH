// Reproducible captures of the local synthetic demo. Requires Chrome and a running Vite server.
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep, basename } from 'node:path';

const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const base = process.env.APP_URL || 'http://localhost:5173/';
const output = new URL('../docs/screenshots/', import.meta.url);
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'hfg-capture-'));
const port = 19000 + Math.floor(Math.random() * 2000);
const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
let chromeError = '';
proc.stderr.on('data', chunk => { chromeError += String(chunk).slice(0, 1000); });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let ws;
try {
  let target;
  for (let i = 0; i < 40; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json())[0]; if (target?.webSocketDebuggerUrl) break; } catch {}
    await wait(250);
  }
  if (!target?.webSocketDebuggerUrl) throw new Error(`Chrome CDP did not start: ${chromeError.slice(0, 500)}`);
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (!msg.id) return;
    const p = pending.get(msg.id); if (!p) return;
    pending.delete(msg.id);
    msg.error ? p.reject(Error(msg.error.message)) : p.resolve(msg.result);
  };
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
  });
  const go = async (route, ms = 1400) => { await call('Page.navigate', { url: `${base}#${route}` }); await wait(ms); };
  const js = async expression => (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  const shot = async (name, width = 1440, height = 900) => {
    if (process.env.CAPTURE_ONLY && process.env.CAPTURE_ONLY !== name) return;
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await wait(500);
    const { data } = await call('Page.captureScreenshot', { format: 'jpeg', quality: 82, captureBeyondViewport: false });
    await writeFile(new URL(name + '.jpg', output), Buffer.from(data, 'base64'));
    console.log(name, await js('document.title'), await js('location.hash'));
  };
  await call('Page.enable'); await call('Runtime.enable');
  await go('/'); await shot('landing');
  await js(`localStorage.setItem('resqmed_demo_user_v1', JSON.stringify({uid:'hfg-demo-patient',displayName:'Demo Patient',email:'demo@example.test'})); sessionStorage.setItem('demo_logged_in','true')`);
  await go('/app');
  await js(`sessionStorage.setItem('demo_logged_in','true'); window.dispatchEvent(new Event('demo-auth-changed'))`);
  await wait(300); await shot('patient-dashboard');
  await js(`document.querySelector('button[aria-label^="Open Kaya"]')?.click()`); await wait(600); await shot('kaya-voice');
  await js(`document.querySelector('textarea[placeholder^="Message Kaya"]')?.focus()`);
  await call('Input.insertText', { text: 'Mujhe skin specialist chahiye' });
  await wait(250);
  await js(`document.querySelector('textarea[placeholder^="Message Kaya"]')?.closest('form')?.requestSubmit()`);
  await wait(700);
  if (await js(`document.body.innerText.includes('matching demo options')`)) await shot('kaya-doctor-discovery', 480, 880);
  if (process.env.CAPTURE_ONLY === 'kaya-booking') {
    await js(`document.querySelector('article a[href*="&slot="]')?.click()`);
    await wait(750);
    if (!await js(`location.hash.includes('/app/care/book') && location.hash.includes('&slot=') && document.body.innerText.includes('Dr. Sunita Rao')`)) {
      throw Error('Demo slot did not open the existing doctor booking page');
    }
    await shot('kaya-booking', 480, 880);
  }
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await js(`document.querySelector('button[aria-label="Close"]')?.click()`); await wait(400);
  await js(`location.hash = '#/app/vault'`); await wait(700); await shot('health-vault');
  await js(`location.hash = '#/app/care'`); await wait(700); await shot('care-discovery');
  await js(`location.hash = '#/app/sos'`); await wait(500); await shot('sos-countdown');
  await js(`location.hash = '#/hospital'`); await wait(900); await shot('hospital-portal');
  await js(`location.hash = '#/doctor'`); await wait(900); await shot('doctor-portal');
  await js(`location.hash = '#/admin'`); await wait(600); await shot('incident-simulator');
  await go('/app'); await shot('mobile-dashboard', 390, 844);
} finally {
  ws?.close(); proc.kill();
  const safeTemp = resolve(profile).startsWith(resolve(tmpdir()) + sep) && basename(profile).startsWith('hfg-capture-');
  if (safeTemp) await rm(profile, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
}
