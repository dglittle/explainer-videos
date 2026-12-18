// The whole video on one clock (g, seconds from the first frame). The music is 107 beats a minute,
// like the park's own band, and every bit starts on a bar line; the films start the park's clock on a
// bar line too (rig.js startAt), so the dancers and the music keep the same time.
//   node final/plan.mjs  →  final/plan.json
import { readFileSync, writeFileSync } from 'node:fs';
const BAR = 240 / 107, bars = (n) => +(n * BAR).toFixed(4);
const edl = JSON.parse(readFileSync('takes/edl.json'));
// bars each bit lasts, and how long after its start Greg begins
const BITS = [
  { n: 1, bars: 22, lead: 0.6 },   // the trumpet player, the pull back, the title, three people
  { n: 2, bars: 24, lead: 0.5 },   // loops, then Cy's whole visit
  { n: 3, bars: 13, lead: 0.4 },   // the lab, then the nine guests, a bar each
  { n: 4, bars: 16, lead: 0.5 },   // the pond in summer, wiped to winter; three winter scenes
  { n: 5, bars: 15, lead: 0 },     // day wiped to night; the plaza, the lamps, the street, the pond
  { n: 6, bars: 6.4, lead: 0.4 },  // up and away; ends just after the last bar line
];
let g = 0;
const plan = { BAR, bits: {} };
for (const b of BITS) {
  const dur = edl[b.n].dur;
  plan.bits[b.n] = { g, len: bars(b.bars), voice: +(g + b.lead).toFixed(3), voiceEnd: +(g + b.lead + dur).toFixed(3) };
  console.log(`bit ${b.n}: g ${g.toFixed(2)} … ${(g + bars(b.bars)).toFixed(2)}  (${b.bars} bars), voice ${(g + b.lead).toFixed(2)} … ${(g + b.lead + dur).toFixed(2)}`);
  if (b.lead + dur > bars(b.bars)) console.log('  !! voice runs past the end of the bit');
  g = +(g + bars(b.bars)).toFixed(4);
}
plan.end = g;
console.log('end', g.toFixed(2), `= ${Math.floor(g / 60)}:${(g % 60).toFixed(0).padStart(2, '0')}`);
writeFileSync('final/plan.json', JSON.stringify(plan, null, 1));
