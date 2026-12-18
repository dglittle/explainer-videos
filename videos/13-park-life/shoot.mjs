// Films the park. The page's clock is ours: every frame is one fixed step of
// the simulation, drawn, then photographed, so the footage is smooth however
// slow the machine is, and the same every time.
//
//   node shoot.mjs shots/<name>.js [--out clips/<name>.mp4] [--frames dir] [--every N] [--max N] [--scout]
//
// A shot file is page-side code that sets SHOT = { page, setup(), tick(i, sec) }.
// tick runs before each frame: move the camera there. Return 'skip' to step
// without filming, 'end' to stop. rig.js has the helpers. --scout films
// nothing (the shot's console.log still prints).
// Env: CHROME (chromium), FF (~/bin/ffmpeg).
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const here = path.dirname(new URL(import.meta.url).pathname);
const shotFile = args[0], name = path.basename(shotFile, '.js');
const FPS = +opt('--fps', 30), MAX = +opt('--max', 1e9), scout = args.includes('--scout');
const EVERY = +opt('--every', 1); // film one frame in N (for a quick look)
const framesDir = opt('--frames', null), out = opt('--out', path.join(here, 'clips', name + '.mp4'));
const W = 1280, H = 720, DSF = 1.5; // → 1920×1080, with the page's own text at a size a video can carry
const CHROME = process.env.CHROME || 'chromium', FF = process.env.FF || process.env.HOME + '/bin/ffmpeg';

const shotSrc = readFileSync(shotFile, 'utf8'), rigSrc = readFileSync(path.join(here, 'rig.js'), 'utf8');
let planSrc = 'null';
try { planSrc = readFileSync(path.join(here, 'final', 'plan.json'), 'utf8'); } catch {} // the video's timeline, for the shots that are cut to it
const page = opt('--page', (shotSrc.match(/page:\s*'([^']+)'/) || [, 'park.html'])[1]);

const port = 9400 + (process.pid % 1000); // (two shoots at once must not share one)
const ch = spawn(CHROME, ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--force-color-profile=srgb', `--remote-debugging-port=${port}`, `--window-size=${W},${H}`, `--user-data-dir=/tmp/park-shoot-${port}`, 'about:blank'], { stdio: 'ignore' });
let ws;
for (let i = 0; i < 40 && !ws; i++) {
  await new Promise((r) => setTimeout(r, 250));
  try {
    const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
  } catch {}
}
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pend = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') console.log('PAGE ERROR', d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled') console.log(d.params.args.map((a) => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) => new Promise((r) => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => {
  const r = (await send('Runtime.evaluate', { expression, returnByValue: true })).result;
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DSF, mobile: false });
// before the page runs: our clock, our dice, and nobody draws until we say
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__vt = 0; performance.now = () => window.__vt;
  window.requestAnimationFrame = () => 0;
  { let a = 20261218; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
` });
const loaded = new Promise((r) => { const on = ws.onmessage; ws.onmessage = (m) => { on(m); if (JSON.parse(m.data).method === 'Page.loadEventFired') r(); }; });
await send('Page.navigate', { url: 'file://' + path.join(here, page) });
await loaded;
await ev(`const FPS = ${FPS}, EVERY = ${EVERY}, PLAN = ${planSrc};\n${rigSrc}\n${shotSrc}\n;SHOT.setup && SHOT.setup(); 0`);

let ff = null;
if (!scout && !framesDir) {
  ff = spawn(FF, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '' + FPS, '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
}
if (framesDir) mkdirSync(framesDir, { recursive: true });

const t0 = Date.now();
let filmed = 0, msStep = 0, msShot = 0;
for (let i = 0; i < 1e7 && filmed < MAX; i++) {
  let tk = Date.now();
  const r = await ev(`__step(${i})`);
  msStep += Date.now() - tk; tk = Date.now();
  if (r === 'end') break;
  if (r === 'skip' || scout || i % EVERY) continue;
  const buf = Buffer.from(r === 'photo' ? (await send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true })).result.data : r.slice(r.indexOf(',') + 1), 'base64');
  msShot += Date.now() - tk;
  if (framesDir) writeFileSync(path.join(framesDir, `${name}-${String(filmed).padStart(5, '0')}.jpg`), buf);
  else if (!ff.stdin.write(buf)) await new Promise((res) => ff.stdin.once('drain', res));
  if (++filmed % 300 === 0) console.log('frame', filmed, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
console.log(scout ? 'scouted' : `${filmed} frames (${(filmed / FPS).toFixed(1)} s) → ${framesDir || out}`, ((Date.now() - t0) / 1000).toFixed(0) + 's', filmed ? `(per frame: step ${(msStep / filmed).toFixed(0)} ms, photo ${(msShot / filmed).toFixed(0)} ms)` : '');
ws.close(); ch.kill();
process.exit(0);
