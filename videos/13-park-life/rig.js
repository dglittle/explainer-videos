// Page-side helpers for shots (shoot.mjs puts this in the park's page, after
// `const FPS`). The park's own globals are all in reach: cam, people, follow,
// setFollow, clickPerson, time, describe...
const DT = 1 / FPS;
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// keys [[t, a, b, ...], ...] → the values at `sec`, eased from each key to the next
function along(sec, keys) {
  if (sec <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    if (sec > keys[i][0]) continue;
    const p = keys[i - 1], q = keys[i], u = smooth((sec - p[0]) / (q[0] - p[0]));
    return q.slice(1).map((v, j) => p[j + 1] + (v - p[j + 1]) * u);
  }
  return keys[keys.length - 1].slice(1);
}
// camera keys [[t, x, y, z], ...]; zoom is eased by ratio, so it feels even
function camAlong(sec, keys) {
  const [x, y, lz] = along(sec, keys.map(([t, x, y, z]) => [t, x, y, Math.log(z)]));
  cam.x = x; cam.y = y; cam.z = Math.exp(lz);
  if (cam.z <= 5) clampCam(); // (closer than the park lets you go is allowed here)
}

// the park's clock without the drawing (stepped exactly as a filmed frame steps it)
function simulate(seconds, onGone = personGone) {
  for (let n = Math.round(seconds * FPS); n > 0; n--) {
    __vt += 1000 / FPS;
    const dt = Math.min(0.05, (__vt - last) / 1000);
    last = __vt;
    time += dt;
    for (const p of people) updatePerson(p, dt, time);
    updateCars(dt, time);
    managePopulation(time, onGone);
  }
}

// which bits of the page are in the picture (nothing but the park, unless asked)
let uiShown = false;
function ui({ card = false, hint = false, followCard = false } = {}) {
  let st = document.getElementById('rig-ui');
  if (!st) { st = document.createElement('style'); st.id = 'rig-ui'; document.head.appendChild(st); }
  st.textContent = `${card ? '' : '#card { display: none; }'} ${hint ? '' : '#hint { display: none; }'} ${followCard ? '' : '#follow { display: none !important; }'}`;
  uiShown = card || hint || followCard;
}

// A frame straight off the canvas (ten times quicker than photographing the
// page), with the page's paper grain laid over it the way the CSS does.
const film = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height }).getContext('2d');
{
  const tile = document.createElement('canvas');
  tile.width = tile.height = 200;
  const g = tile.getContext('2d'), img = g.createImageData(200, 200);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.random() < 0.5 ? 0 : 255;
    img.data[i + 3] = Math.random() * 12;
  }
  g.putImageData(img, 0, 0);
  film.grain = film.createPattern(tile, 'repeat');
  film.grain.setTransform(new DOMMatrix().scale(window.devicePixelRatio));
}
function grab() {
  film.drawImage(canvas, 0, 0);
  film.fillStyle = film.grain;
  film.fillRect(0, 0, canvas.width, canvas.height);
  drawCaption(); drawBig(); drawCode();
  return film.canvas.toDataURL('image/jpeg', 0.96);
}

const plan = (p) => p.plan.map((s) => s.k + (s.key ? ':' + s.key : '')).join(' > ');
const whereIs = (p) => Math.round(p.x) + ',' + Math.round(p.y);
// a number that changes if anyone in the park is anywhere else
const census = () => people.length + ':' + Math.round(people.reduce((s, p) => s + p.x * 1.7 + p.y, 0));

// one frame: 'skip' (not filmed), 'end', 'photo' (the page's own cards are
// showing, so photograph the page), or the frame itself
function __step(i) {
  const r = SHOT.tick(i, i / FPS);
  if (r) return r;
  __vt += 1000 / FPS;
  frame(__vt);
  if (i % EVERY) return 'skip';
  return uiShown || SHOT.photo ? 'photo' : grab();
}

// --- a pointer, for the shots where someone is seen using the page -------------
const pointerEl = document.body.appendChild(Object.assign(document.createElement('div'), { innerHTML:
  '<div class="ring"></div><svg width="22" height="30" viewBox="0 0 22 30"><path d="M2 2 L2 23 L7.4 18.2 L11 26.6 L14.4 25.1 L10.8 16.9 L18 16.6 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>' }));
pointerEl.style.cssText = 'position: fixed; left: 0; top: 0; z-index: 99; pointer-events: none; display: none;';
pointerEl.firstChild.style.cssText = 'position: absolute; left: -16px; top: -16px; width: 36px; height: 36px; border-radius: 50%; border: 3px solid #fffaf0; opacity: 0;';
// put the pointer at a place on screen (CSS px), or pointer(null) to take it away; the park sees it as the mouse
function pointer(x, y) {
  pointerEl.style.display = x == null ? 'none' : 'block';
  if (typeof mouse !== 'undefined') { mouse.x = x == null ? -1 : x; mouse.y = x == null ? -1 : y; }
  if (x != null) pointerEl.style.transform = `translate(${x - 2}px, ${y - 2}px)`;
}
// the little ring a click leaves: u goes 0 → 1 over its life
function clickRing(u) {
  const r = pointerEl.firstChild;
  r.style.opacity = u < 0 || u > 1 ? 0 : 1 - u;
  r.style.transform = `scale(${0.4 + u * 0.9})`;
}
// the park's speed (its ▶▶ button, but any number)
function speedTo(n) {
  speed = Math.max(1, Math.round(n));
  speedEl.textContent = speed === 1 ? '▶ 1×' : `▶▶ ${speed}×`;
}
const centreOf = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

// --- a caption, bottom left, in the manner of the park's own "following" card ---
// caption(tag, title, a): a is how much of it is there (0 → 1). Fast frames only.
let cap = null, capTagSize = 12; // (a shot can make the small line bigger)
function caption(tag, title, a = 1) { cap = a > 0.01 && title ? { tag, title, a } : null; }
function drawCaption() {
  if (!cap) return;
  const g = film, k = window.devicePixelRatio, F = 'Futura, "Century Gothic", "Trebuchet MS", sans-serif';
  g.save();
  g.scale(k, k);
  g.globalAlpha = cap.a;
  g.font = `800 26px ${F}`;
  const TS = capTagSize, wt = cap.tag ? (g.font = `700 ${TS}px ${F}`, g.measureText(cap.tag.toUpperCase()).width + cap.tag.length * 2) : 0;
  g.font = `800 26px ${F}`;
  const w = Math.max(190, g.measureText(cap.title).width + 36, wt + 36), h = cap.tag ? 62 + TS : 54, x = 40, y = 720 - 44 - h + (1 - cap.a) * 10;
  g.fillStyle = '#e8452c'; g.fillRect(x + 7, y + 7, w, h);
  g.fillStyle = '#1c1b2e'; g.fillRect(x, y, w, h);
  g.fillStyle = '#f7ecd4'; g.textBaseline = 'alphabetic';
  g.fillText(cap.title, x + 18, y + h - 19);
  if (cap.tag) {
    g.font = `700 ${TS}px ${F}`; g.fillStyle = '#f4a11d';
    try { g.letterSpacing = '2px'; } catch {}
    g.fillText(cap.tag.toUpperCase(), x + 18, y + 14 + TS);
    try { g.letterSpacing = '0px'; } catch {}
  }
  g.restore();
}

// --- a tour: the camera goes from one subject to the next ------------------------
const ELSEWHERE = /arriving|heading|waiting|off to|stroll|napping|reading|cocoa|rolling out|looking for room|taking|meeting|catching/;
// someone of a kind who is in the middle of their own thing (or of `doing`), nearest the camera
function someone(id, doing, not = []) {
  const c = people.filter((p) => (!id || p.kind.id === id) && !not.includes(p)), d = (p) => Math.hypot(p.x - cam.x, p.y - cam.y);
  const at = doing ? c.filter((p) => doing.test(describe(p))) : [], busy = c.filter((p) => !ELSEWHERE.test(describe(p)));
  return (at.length ? at : busy.length ? busy : c).sort((a, b) => d(a) - d(b))[0];
}
// where to point the camera for a subject: a person (with whoever of their kind is beside them), or a spot
function spotOf(s) {
  if (!s.kind) return [s.x, s.y];
  const near = people.filter((p) => p.kind === s.kind && Math.hypot(p.x - s.x, p.y - s.y) < 150);
  if (near.length < 2) return [s.x, s.y - 30];
  return [near.reduce((a, p) => a + p.x, 0) / near.length, near.reduce((a, p) => a + p.y, 0) / near.length - 26];
}
// stops: [{ for: seconds, who: kind id, doing: /…/, at: [x, y], z, say: [tag, title] | (person) => [tag, title] }]
// Returns a function of film seconds that puts the camera where it should be; false when the tour is over.
function tour(stops) {
  let n = -1, t0 = 0, from, subj, spot, dist = 0, move = 0;
  const seen = [];
  return (v) => {
    while (n < 0 || v - t0 >= stops[n].for) {
      if (n + 1 >= stops.length) return false;
      const s = stops[++n];
      t0 = n ? t0 + stops[n - 1].for : v;
      from = [cam.x, cam.y, cam.z];
      subj = s.at ? { x: s.at[0], y: s.at[1] } : someone(s.who, s.doing, seen) || { x: cam.x, y: cam.y };
      if (subj.kind) seen.push(subj);
      spot = spotOf(subj);
      dist = Math.hypot(spot[0] - from[0], spot[1] - from[1]);
      move = n ? Math.min(5, 1.6 + dist / 520) : 0;
      console.log(`stop ${n} @${v.toFixed(1)}s T=${time.toFixed(0)}`, subj.kind ? `${subj.kind.id} ${subj.name} "${describe(subj)}" ${whereIs(subj)}` : 'spot ' + spot.map(Math.round), `move ${move.toFixed(1)}s`);
    }
    const s = stops[n], c = v - t0, u = move ? smooth(c / move) : 1;
    if (!subj.kind || people.includes(subj)) spot = spotOf(subj);
    const z1 = s.z * (1 + 0.05 * Math.max(0, c - move) / Math.max(1, s.for - move)); // a slow push in while we look
    cam.x = from[0] + (spot[0] - from[0]) * u;
    cam.y = from[1] + (spot[1] - from[1]) * u;
    // a long way to go: rise up on the way over
    cam.z = Math.exp(Math.log(from[2]) + (Math.log(z1) - Math.log(from[2])) * u - Math.log(1 + dist / 1500) * Math.sin(Math.PI * u) ** 2);
    clampCam();
    const say = typeof s.say === 'function' ? (subj.kind ? s.say(subj) : null) : s.say;
    if (say) caption(say[0], say[1], Math.min(smooth((c - move * 0.7) / 0.5), smooth((s.for - 0.3 - c) / 0.5)));
    else caption();
    return true;
  };
}
const nameAndDoing = (p) => [p.name, describe(p)];

// --- cut to the music ---------------------------------------------------------------
// The video's clock is g (see final/plan.mjs); a bar of the music is BAR seconds, and the park's
// own band keeps the same tempo. startAt runs the park forward to about T, exactly on the bar
// that the video will be on at g0, so the dancers on the screen and the music agree.
const BAR = 240 / 107;
function startAt(T, g0 = 0) { simulate(g0 + Math.round((T - g0) / BAR) * BAR - time); }

// Like a tour, but it cuts: each stop is { until: film seconds, who, doing, at, z, say, push }.
// Returns a function of film seconds; false after the last stop.
// A stop with T jumps the park on to about that time first (gBase: the video's g when v is 0).
function cuts(stops, t0 = 0, gBase = 0) {
  let n = -1, start = t0, subj, z0;
  const seen = [];
  return (v) => {
    while (n < 0 || v >= stops[n].until - 1e-6) {
      if (n + 1 >= stops.length) return false;
      start = n < 0 ? t0 : stops[n].until;
      const s = stops[++n];
      if (s.T) startAt(s.T, gBase + v);
      if (s.from) { cam.x = s.from[0]; cam.y = s.from[1]; } // (whoever is nearest here)
      subj = s.at ? { x: s.at[0], y: s.at[1] } : someone(s.who, s.doing, seen) || { x: cam.x, y: cam.y };
      if (subj.kind) seen.push(subj);
      console.log(`cut ${n} @${v.toFixed(2)}s T=${time.toFixed(1)}`, subj.kind ? `${subj.kind.id} ${subj.name} "${describe(subj)}" ${whereIs(subj)}` : 'spot ' + [subj.x, subj.y].map(Math.round));
    }
    const s = stops[n], c = v - start, len = s.until - start;
    const spot = spotOf(subj);
    cam.x = spot[0] + (s.dx || 0); cam.y = spot[1] + (s.dy || 0);
    cam.z = s.z * (1 + (s.push ?? 0.07) * (c / len));
    clampCam();
    const say = typeof s.say === 'function' ? (subj.kind ? s.say(subj) : null) : s.say;
    if (say) caption(say[0], say[1], Math.min(smooth((c - 0.15) / 0.3), smooth((len - 0.1 - c) / 0.3)));
    else caption();
    return true;
  };
}

// A big card in the middle of the picture (the title). Fast frames only.
let big = null;
function bigCard(tag, title, a = 1, sub = '') { big = a > 0.01 ? { tag, title, a, sub } : null; }
function drawBig() {
  if (!big) return;
  const g = film, k = window.devicePixelRatio, F = 'Futura, "Century Gothic", "Trebuchet MS", sans-serif';
  g.save();
  g.scale(k, k);
  g.globalAlpha = big.a;
  g.font = `800 ${big.size || 96}px ${F}`;
  const tw = g.measureText(big.title.replace('|', '')).width;
  g.font = `700 15px ${F}`;
  const w = Math.max(tw + 96, 420), h = (big.size || 96) + 86 + (big.sub ? 34 : 0), x = 640 - w / 2, y = (big.y ?? 300) - h / 2 + (1 - big.a) * 14;
  g.fillStyle = '#e8452c'; g.fillRect(x + 12, y + 12, w, h);
  g.fillStyle = '#1c1b2e'; g.fillRect(x, y, w, h);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  try { g.letterSpacing = '4px'; } catch {}
  g.fillStyle = '#f4a11d'; g.fillText(big.tag.toUpperCase(), 640, y + 40);
  try { g.letterSpacing = '0px'; } catch {}
  g.font = `800 ${big.size || 96}px ${F}`;
  const [t1, t2 = ''] = big.title.split('|'), w1 = g.measureText(t1).width, w2 = g.measureText(t2).width; // "PARK |LIFE": the second word in red
  g.textAlign = 'left';
  g.fillStyle = '#f7ecd4'; g.fillText(t1, 640 - (w1 + w2) / 2, y + 40 + (big.size || 96));
  g.fillStyle = '#e8452c'; g.fillText(t2, 640 - (w1 + w2) / 2 + w1, y + 40 + (big.size || 96));
  g.textAlign = 'center';
  if (big.sub) { g.font = `500 19px ${F}`; g.fillStyle = '#f7ecd4'; g.fillText(big.sub, 640, y + h - 24); }
  g.restore();
}

// A card of code, down the left of the picture. lines: the text; shown: how many lines are
// there yet (they arrive from the top). Fast frames only.
let code = null;
function codeCard(tag, lines, a = 1, shown = 1e9) { code = a > 0.01 ? { tag, lines, a, shown } : null; }
function drawCode() {
  if (!code) return;
  const g = film, k = window.devicePixelRatio, F = 'Menlo, "DejaVu Sans Mono", monospace', LH = 17.6, x = 40, y = 34, w = 640, h = 54 + code.lines.length * LH;
  g.save();
  g.scale(k, k);
  g.globalAlpha = code.a;
  g.translate(0, (1 - code.a) * 12);
  g.fillStyle = '#e8452c'; g.fillRect(x + 9, y + 9, w, h);
  g.fillStyle = '#1c1b2e'; g.fillRect(x, y, w, h);
  g.font = '700 12px Futura, "Century Gothic", "Trebuchet MS", sans-serif';
  try { g.letterSpacing = '2px'; } catch {}
  g.fillStyle = '#f4a11d'; g.textBaseline = 'alphabetic'; g.fillText(code.tag.toUpperCase(), x + 18, y + 26);
  try { g.letterSpacing = '0px'; } catch {}
  g.font = `500 13.4px ${F}`;
  code.lines.forEach((ln, i) => {
    if (i >= code.shown) return;
    const yy = y + 52 + i * LH;
    let xx = x + 18;
    // comments quiet, 'strings' gold, the rest cream
    const note = ln.indexOf('//'), body = note < 0 ? ln : ln.slice(0, note);
    for (const part of body.split(/('[^']*')/)) {
      g.fillStyle = part[0] === "'" ? '#f4a11d' : '#f7ecd4';
      g.fillText(part, xx, yy); xx += g.measureText(part).width;
    }
    if (note >= 0) { g.fillStyle = '#8f8aa8'; g.fillText(ln.slice(note), xx, yy); }
  });
  g.restore();
}
