// Tries the studio in a headless browser with a pretend camera and microphone:
// records a few seconds of bit 2, waits for it to be sent, and prints what happened.
//   node test.mjs <url>
import { spawn } from 'node:child_process';
const url = process.argv[2], port = 9400 + (process.pid % 1000);
const ch = spawn('chromium', ['--headless=new', '--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${port}`, '--window-size=1440,900', `--user-data-dir=/tmp/studio-test/profile-${port}`, 'about:blank'], { stdio: 'ignore' });
let ws;
for (let i = 0; i < 40 && !ws; i++) {
  await new Promise((r) => setTimeout(r, 250));
  try { ws = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page').webSocketDebuggerUrl); } catch {}
}
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') console.log('PAGE ERROR', d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled') console.log('console:', d.params.args.map((a) => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) => new Promise((r) => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (f) => { const { writeFileSync } = await import('node:fs'); writeFileSync(f, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await wait(2500);
await shot('/tmp/studio-test/1-start.png');
await ev(`show(2); 0`);
await ev(`document.getElementById('count').checked = false; startRec(); 0`);
await wait(7000);
console.log('recording?', await ev(`recording()`), 'clip at', await ev(`clip.currentTime`), 'log', await ev(`log.length`));
await shot('/tmp/studio-test/2-recording.png');
await ev(`stopRec(); 0`);
for (let i = 0; i < 40; i++) { await wait(500); if (await ev(`takes.length && takes[0].up`)) break; }
console.log('takes', await ev(`JSON.stringify(takes.map((t) => ({ id: t.id, bit: t.bit, dur: t.dur, bytes: t.blob.size, type: t.blob.type, up: t.up, log: t.log.length })))`));
console.log('status line:', await ev(`document.querySelector('.take .st').textContent`));
console.log('nav:', await ev(`[...document.querySelectorAll('nav button')].map((b) => b.innerText.replace(/\\n/g, ' | ')).join(' ;; ')`));
await ev(`window.scrollTo(0, 500); 0`);
await shot('/tmp/studio-test/3-after.png');
ws.close(); ch.kill(); process.exit(0);
