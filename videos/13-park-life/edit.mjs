// Tightens Greg's takes: trims the head and tail, and shortens any pause longer than LONG to CAP.
//   node edit.mjs  →  takes/edl.json  { bit: { keeps: [[a, b], …], dur, words: [[t, word], …] } }  (t in the tightened take)
// A cut overlaps X seconds (picture and sound crossfade), so each kept piece but the last runs X on into the pause.
import { readFileSync, writeFileSync } from 'node:fs';
const LONG = 1.25, CAP = 0.85, HEAD = 0.4, TAIL = 0.6, X = 0.12, MERGE = 0.2;
const edl = {};
for (const line of readFileSync('takes/sil.txt', 'utf8').trim().split('\n')) {
  const [n, ...v] = line.trim().split(/\s+/).map(Number);
  const dur = JSON.parse(readFileSync(`takes/s${n}.json`)).duration;
  let sil = [];
  for (let i = 0; i < v.length; i += 2) sil.push([v[i], v[i + 1] ?? dur]);
  // a blip shorter than MERGE between two silences (a breath, a click) is silence too
  sil = sil.reduce((a, s) => (a.length && s[0] - a.at(-1)[1] < MERGE ? (a.at(-1)[1] = s[1], a) : [...a, s]), []);
  const first = sil[0][0] < 0.05 ? sil.shift()[1] : 0, last = dur - sil.at(-1)[1] < 0.05 ? sil.pop()[0] : dur;
  const keeps = [[Math.max(0, first - HEAD), 0]];
  for (const [a, b] of sil) if (b - a > LONG) { keeps.at(-1)[1] = a + CAP / 2; keeps.push([b - CAP / 2, 0]); }
  keeps.at(-1)[1] = Math.min(dur, last + TAIL);
  // where a moment of the take lands in the tightened take
  const map = (t) => { let o = 0; for (const [a, b] of keeps) { if (t < b) return o + Math.max(0, t - a); o += b - a; } return o; };
  const words = JSON.parse(readFileSync(`takes/tr/s${n}.json`)).segments.flatMap((s) => s.words.map((w) => [+map(w.start).toFixed(2), w.word.trim()]));
  edl[n] = { keeps: keeps.map(([a, b], i) => [+a.toFixed(3), +(b + (i < keeps.length - 1 ? X : 0)).toFixed(3)]), X, dur: +map(1e9).toFixed(3), was: dur, words };
  console.log(`bit ${n}: ${dur.toFixed(1)} → ${edl[n].dur.toFixed(1)} s, ${keeps.length - 1} cuts\n  ` + words.map(([t, w]) => `${t} ${w}`).join(' '));
}
writeFileSync('takes/edl.json', JSON.stringify(edl, null, 1));
console.log('total', Object.values(edl).reduce((a, e) => a + e.dur, 0).toFixed(1));
