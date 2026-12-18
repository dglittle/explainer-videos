// Park Life · the studio. Each bit: the pictures play, Greg talks to the camera
// over them, the take (voice + face) is kept in this browser and sent to the
// voice server in pieces, with a log of which picture was up at each moment.
const API = 'https://test.bloop.monster:61920', K = '<VOICE_KEY>', PRE = 'park1';
const CLIP = (n) => `park-life-studio-s${n}.mp4`;
const PIECE = 24e6; // bytes per upload

// What each bit is about. `about` is the gist; `could` are things that might be worth saying; `facts` are for glancing at.
const BITS = [
  { n: 1, name: 'The shirt', see: 'the whole park, then the trumpet player, the band and the dancers, then a wander from person to person',
    about: 'Where this came from: you saw a shirt in a YouTube video, a jazz-poster sort of print with a trumpet player made of flat shapes, and it gave you the idea of a “game” that is just a scene of people doing things in a park. You asked an AI for it, and this is what came back.',
    could: ['what it was about that look that you liked', 'that there is nothing to win: you just watch (like sitting in Central Park)', 'that you asked Claude to make it, and how that went', 'whatever catches your eye as the camera wanders'],
    facts: ['about 250 people in the park at once, 31 kinds of them in summer', 'one web page: no libraries, no image files, everything is drawn by code (about 5,900 lines)', 'the band: trumpet, sax, bass, drums, always there', 'it lives at dglittle.github.io/park-life', 'the shirt picture itself is a frame of someone else’s video: say (here or in the notes) if you want it shown'] },
  { n: 2, name: 'Everyone has a day out', see: 'a click on Cy the stilt walker as they arrive, then their whole visit, quickly: a lap, a dance, a ribbon, the metro home',
    about: 'You asked for the people to have arcs: each one arrives, does a few things, and goes home. Click on anyone and the camera stays with them, and a card tells you what they are up to and what they have done so far.',
    could: ['why you wanted that (a crowd of loops versus a crowd of little stories)', 'people come in by the gates and the metro, and wait for the lights to cross the road; there are cars', 'the “can you spot…” list on the card, if you like it', 'what it is like to follow one person'],
    facts: ['Cy: arrives on foot from the south, waits for the light, walks a lap on stilts, high-kicks to the band, twirls a ribbon, takes the metro home after 5:26', 'the pictures speed up to 12× in the long parts (the park’s own ▶▶ button goes to 4×)', 'when someone leaves, a new person arrives to take their place'] },
  { n: 3, name: 'Who drew whom', see: 'the “lab” page with every character on it, one character’s page, then the band, then the nine guest characters with who drew each',
    about: 'You asked for a way for an AI agent to design a new character, and then asked three different models to each add three. So some of the people in the park were drawn by Fable, some by Opus, and some by Astra.',
    could: ['the idea: a character is one small file (what they look like, how they move, what they plan to do with their day)', 'everyone can hear the same beat, so the dancing lines up', 'which of the nine you like best', 'whether you can tell who drew what', 'the lab: a page where a new character can be looked at before it goes into the park'],
    facts: ['Fable (Anthropic): pogo kid, double-dutch skippers, pigeon feeder', 'Opus (Anthropic): unicyclist, drum majorette, tug of war', 'Astra (OpenAI): birdwatcher, magician, chess players', 'the beat is 107 a minute', 'the guide the models were given is CHARACTERS.md in the repo; 37 character files in all'] },
  { n: 4, name: 'Winter', see: 'the same park under snow: skating on the pond, a snowball fight, skiers, sledges, roast chestnuts, the band, a snowman going up, cocoa',
    about: 'Then you asked for winter. Same park, same band, but the pond is frozen and the people have come to do winter things.',
    could: ['your favourite winter detail', 'what had to go (rowing boats, picnics, kites, yoga) and what came instead', 'the snowmen get built bit by bit, and stay', 'anything about how it was made that surprised you'],
    facts: ['29 kinds of people in winter, about 230 at once', 'winter only: ice skaters, skiers, sledges, snowman builders, the snowball fight, chestnut sellers', 'the link on the card says “come back in winter”'] },
  { n: 5, name: 'Night', see: 'the park in daylight, then the same moment wipes to night (and back, and again): the bandstand, the street and its windows, the pond, lamps and fireflies',
    about: 'Last thing you asked for: a night version, “just to see how it looks”. It is the same summer park with the same people in the same places, after dark.',
    could: ['how it looks to you', 'nothing is drawn differently at night: every colour is swapped for its moonlit one, depending on how far it is from a lamp', 'the lamps make pools of day; windows, headlamps, stars and fireflies shine by themselves', 'there is no sunset yet: it is day or it is night'],
    facts: ['summer only for now (no winter night)', 'the link on the card says “come back after dark”', 'the wipe in the pictures is two films of the same moment, laid over each other'] },
  { n: 6, name: 'On the shelf, for now', see: 'from the band, slowly up and away until the whole park is in view, while day turns to night',
    about: 'You are tabling it here. Say where it lives, and what might be nice to do if you (or anyone) pick it up again.',
    could: ['it is open: MIT licence, on GitHub, and anyone (or anyone’s AI) can add a character', 'ideas for later: a real sunset between day and night, winter nights, more characters, sound', 'what you would want it to become, if anything', 'goodbye, in whatever way feels right (the video will just stop)'],
    facts: ['github.com/dglittle/park-life', 'to play: dglittle.github.io/park-life'] },
];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const clip = $('clip'), me = $('me');
const stEl = new Map(), sending = new Set(); // per take: its status line on the page; whether it is on its way
let cur = +(localStorage.getItem(PRE + '-bit') || 1), stream = null, an = null, rec = null, chunks = [], t0 = 0, log = [], ticker = null, takes = [];

// ---- takes, kept in IndexedDB ---------------------------------------------------
let db;
const idb = new Promise((res, rej) => {
  const q = indexedDB.open('park-studio-1', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('takes', { keyPath: 'id' });
  q.onsuccess = () => res((db = q.result));
  q.onerror = () => rej(q.error);
});
const store = (m) => db.transaction('takes', m).objectStore('takes');
const save = (t) => new Promise((res) => (store('readwrite').put(t).onsuccess = res));
async function loadTakes() {
  await idb;
  takes = await new Promise((res) => { const q = store('readonly').getAll(); q.onsuccess = () => res(q.result); });
  takes.sort((a, b) => (a.id < b.id ? 1 : -1)); // newest first
}
const takesOf = (n) => takes.filter((t) => t.bit === n);
const pickOf = (n) => takesOf(n).find((t) => t.pick) || takesOf(n)[0];

// ---- the page ---------------------------------------------------------------------
function drawNav() {
  $('nav').innerHTML = BITS.map((b) => {
    const ts = takesOf(b.n), p = pickOf(b.n);
    return `<button data-n="${b.n}" class="${b.n === cur ? 'on' : ''} ${ts.length ? 'has' : ''}"><b>${b.n} · ${esc(b.name)}</b><i>${ts.length ? `${ts.length} take${ts.length > 1 ? 's' : ''} · using ${fmt(p.dur)}${p.up ? ' ✓' : ' (not sent yet)'}` : 'nothing recorded yet'}</i></button>`;
  }).join('') + `<div class="foot small">When you’re done, just tell Claude in the chat. Anything marked ✓ has already arrived.</div>`;
  for (const e of $('nav').querySelectorAll('button')) e.onclick = () => recording() || show(+e.dataset.n);
}
function show(n) {
  cur = n; localStorage.setItem(PRE + '-bit', n);
  const b = BITS[n - 1];
  if (!clip.src.endsWith(CLIP(n))) { clip.src = CLIP(n); clip.load(); }
  $('brief').innerHTML = `<div class="card"><div class="tag">bit ${b.n} of ${BITS.length} · what it’s about</div><h2>${esc(b.name)}</h2><p>${esc(b.about)}</p>
    <div class="tag" style="margin-top:12px">you could talk about</div><ul>${b.could.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
    <div class="card facts"><div class="tag">on the screen</div><p style="font-size:14px;margin:4px 0 12px">${esc(b.see)}</p>
    <div class="tag">facts, if you want them</div><ul>${b.facts.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`;
  drawNav(); drawTakes();
}
function drawTakes() {
  const ts = takesOf(cur), box = $('takes'), p = pickOf(cur);
  box.innerHTML = ts.length ? '' : '<div class="small">None yet.</div>';
  for (const t of ts) {
    const d = document.createElement('div');
    d.className = 'take' + (t === p ? ' pick' : '');
    d.innerHTML = `<video controls playsinline preload="metadata"></video><div><b>${t.id.slice(PRE.length + 4)}</b> <span class="small">${fmt(t.dur)} · ${(t.blob.size / 1e6).toFixed(1)} MB${t === p ? ' · <span class=ok>the one I’ll use</span>' : ''}</span><br>
      <input placeholder="note about this take (optional)" value="${esc(t.note || '')}"><br>
      <button class="star">${t === p ? '★ using this one' : '☆ use this one'}</button><button class="up">⬆ send again</button><button class="del">✕ delete</button> <span class="st small">${t.up ? '<span class=ok>sent ✓</span>' : 'not sent yet'}</span></div>`;
    const v = d.querySelector('video');
    v.src = URL.createObjectURL(t.blob);
    // play a take and the pictures run alongside, as they did while it was recorded
    const sync = () => { const c = clipAt(t, v.currentTime); if (Math.abs(clip.currentTime - c) > 0.4) clip.currentTime = c; };
    v.onplay = () => { if (recording()) return v.pause(); sync(); clip.play(); };
    v.ontimeupdate = () => v.paused || sync();
    v.onpause = v.onended = () => clip.pause();
    d.querySelector('input').onchange = async (e) => { t.note = e.target.value; await save(t); sendMeta(t).catch(() => {}); };
    d.querySelector('.star').onclick = async () => { for (const o of ts) { const was = o.pick; o.pick = o === t; if (was !== o.pick) { await save(o); sendMeta(o).catch(() => {}); } } drawNav(); drawTakes(); };
    d.querySelector('.up').onclick = () => upload(t);
    d.querySelector('.del').onclick = () => { if (confirm('Delete this take from this browser? (A copy that was already sent stays with Claude, marked as deleted.)')) { t.deleted = true; sendMeta(t).catch(() => {}); store('readwrite').delete(t.id).onsuccess = async () => { await loadTakes(); drawNav(); drawTakes(); }; } };
    stEl.set(t.id, d.querySelector('.st'));
    box.appendChild(d);
  }
}
// where the pictures were, t seconds into a take
function clipAt(t, s) {
  let e = t.log[0] || { t: 0, c: 0 };
  for (const x of t.log) { if (x.t > s) break; e = x; }
  const c = e.c + (s - e.t), D = clip.duration || 1e9;
  return c % D;
}

// ---- microphone and camera ------------------------------------------------------------
async function devices() {
  try {
    const all = await navigator.mediaDevices.enumerateDevices();
    for (const [id, kind, none] of [['mic', 'audioinput', ''], ['cam', 'videoinput', '<option value="none">no camera (voice only)</option>']]) {
      const v = $(id).value || localStorage.getItem(PRE + '-' + id) || '';
      $(id).innerHTML = all.filter((d) => d.kind === kind).map((d, i) => `<option value="${esc(d.deviceId)}">${esc(d.label || (kind === 'audioinput' ? 'microphone ' : 'camera ') + (i + 1))}</option>`).join('') + none;
      if ([...$(id).options].some((o) => o.value === v)) $(id).value = v;
    }
  } catch (e) {}
}
async function openDevices() {
  if (stream) stream.getTracks().forEach((t) => t.stop());
  const c = $('clean').checked, mic = $('mic').value, cam = $('cam').value;
  const audio = { deviceId: mic ? { exact: mic } : undefined, echoCancellation: c, noiseSuppression: c, autoGainControl: c, channelCount: 1 };
  const video = cam === 'none' ? false : { deviceId: cam ? { exact: cam } : undefined, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };
  try { stream = await navigator.mediaDevices.getUserMedia({ audio, video }); }
  catch (e) {
    if (!video) throw e;
    stream = await navigator.mediaDevices.getUserMedia({ audio, video: false }); // no camera: voice alone still works
    $('status').textContent = 'no camera (' + e.name + '): recording voice only';
  }
  await devices();
  localStorage.setItem(PRE + '-mic', $('mic').value); localStorage.setItem(PRE + '-cam', $('cam').value);
  const hasCam = stream.getVideoTracks().length > 0;
  me.classList.toggle('off', !hasCam);
  me.srcObject = hasCam ? stream : null;
  const ac = new AudioContext(), src = ac.createMediaStreamSource(stream);
  an = ac.createAnalyser(); an.fftSize = 1024; src.connect(an);
  $('open').style.display = 'none';
}
(function meter() {
  if (an) {
    const a = new Float32Array(an.fftSize); an.getFloatTimeDomainData(a);
    let m = 0; for (const x of a) m = Math.max(m, Math.abs(x));
    const i = $('meter').firstChild; i.style.width = Math.min(100, m * 110) + '%'; i.style.background = m > 0.95 ? '#e8452c' : m > 0.6 ? '#f4a11d' : '#1f9488';
  }
  requestAnimationFrame(meter);
})();
$('open').onclick = () => openDevices().catch((e) => alert('Could not open the microphone: ' + e.message));
$('mic').onchange = $('cam').onchange = $('clean').onchange = () => { if (stream && !recording()) openDevices().catch(() => {}); };

// ---- recording ------------------------------------------------------------------------
const recording = () => !!rec && rec.state === 'recording';
const now = () => (performance.now() - t0) / 1000;
let starting = false;
async function startRec() {
  if (recording() || starting) return;
  starting = true;
  try {
    for (const v of document.querySelectorAll('.take video')) v.pause();
    if (!stream || stream.getTracks().some((t) => t.readyState !== 'live')) {
      try { await openDevices(); } catch (e) { alert('Could not open the microphone: ' + e.message); return; }
    }
    clip.pause(); clip.currentTime = 0;
    if ($('count').checked) {
      const cd = $('cd'); cd.style.display = 'flex';
      for (const n of [3, 2, 1]) { cd.textContent = n; await new Promise((r) => setTimeout(r, 700)); }
      cd.style.display = 'none';
    }
    const cam = stream.getVideoTracks().length > 0;
    const mt = (cam ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'] : ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm']).find((m) => MediaRecorder.isTypeSupported(m));
    rec = new MediaRecorder(stream, { mimeType: mt, audioBitsPerSecond: 160000, videoBitsPerSecond: 2500000 });
    chunks = []; log = [];
    const bit = cur, r = rec;
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.onstop = () => addTake(new Blob(chunks, { type: r.mimeType }), bit, r.dur, log.slice());
    t0 = performance.now(); r.start(1000);
    clip.play().catch(() => {});
    $('live').classList.add('on'); $('rec').disabled = true; $('stop').disabled = false;
    ticker = setInterval(() => { $('clock').textContent = fmt(now()); log.push({ t: +now().toFixed(2), c: +clip.currentTime.toFixed(2) }); }, 500);
    log.push({ t: 0, c: 0 });
  } finally { starting = false; }
}
function stopRec() {
  if (!recording()) return;
  rec.dur = now(); rec.stop(); clip.pause(); clearInterval(ticker);
  $('live').classList.remove('on'); $('rec').disabled = false; $('stop').disabled = true;
}
$('rec').onclick = startRec; $('stop').onclick = stopRec;
$('watch').onclick = () => { if (recording()) return; if (clip.paused) { clip.currentTime = 0; clip.play(); } else clip.pause(); };
clip.onplay = clip.onpause = () => ($('watch').textContent = clip.paused ? '▶ just watch the pictures' : '❚❚ pause the pictures');
addEventListener('keydown', (e) => {
  if (/TEXTAREA|INPUT|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'r' || e.key === 'R') startRec();
  else if (e.key === 's' || e.key === 'S' || e.key === 'Escape') stopRec();
});
addEventListener('beforeunload', (e) => { if (recording() || sending.size) { e.preventDefault(); e.returnValue = ''; } });

async function addTake(blob, bit, dur, log) {
  await idb;
  const d = new Date(), p = (n) => String(n).padStart(2, '0');
  const id = `${PRE}-s${bit}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  const t = { id, bit, blob, dur, log, when: d.toString(), note: '', up: false, pick: false };
  for (const o of takesOf(bit)) if (o.pick) { o.pick = false; await save(o); sendMeta(o).catch(() => {}); } // a new take becomes the one in use
  await save(t);
  await loadTakes(); drawNav(); drawTakes();
  upload(takes.find((x) => x.id === id));
}

// ---- sending takes to Claude (in pieces, so a long take is no trouble) -------------------
const say = (t, html) => { const el = stEl.get(t.id); if (el && el.isConnected) el.innerHTML = html; };
function sendMeta(t) {
  const b = BITS[t.bit - 1], ext = t.blob.type.includes('mp4') ? 'mp4' : 'webm';
  const body = { id: t.id, bit: t.bit, name: b.name, clip: CLIP(t.bit), when: t.when, duration: t.dur, mime: t.blob.type, ext, bytes: t.blob.size, pieces: Math.ceil(t.blob.size / PIECE), note: t.note, pick: !!t.pick, deleted: !!t.deleted, log: t.log, agent: navigator.userAgent };
  return fetch(`${API}/meta?k=${K}&id=${t.id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => { if (!r.ok) throw Error('meta ' + r.status); });
}
async function upload(t) {
  if (!t || sending.has(t.id)) return;
  sending.add(t.id);
  const ext = t.blob.type.includes('mp4') ? 'mp4' : 'webm', n = Math.ceil(t.blob.size / PIECE);
  try {
    for (let i = 0; i < n; i++) {
      say(t, `sending… ${Math.round((i / n) * 100)}%`);
      const r = await fetch(`${API}/upload?k=${K}&id=${t.id}.p${String(i).padStart(2, '0')}&ext=${ext}`, { method: 'POST', body: t.blob.slice(i * PIECE, (i + 1) * PIECE, 'application/octet-stream') });
      if (!r.ok) throw Error('upload ' + r.status);
      const j = await r.json();
      if (j.bytes !== Math.min(PIECE, t.blob.size - i * PIECE)) throw Error('piece ' + i + ' arrived short');
    }
    await sendMeta(t);
    t.up = true; sending.delete(t.id);
    await save(t);
    say(t, '<span class=ok>sent ✓</span>'); drawNav();
  } catch (e) {
    sending.delete(t.id);
    say(t, `<span class=bad>not sent (${esc(e.message)}). It is safe in this browser: press “send again”.</span>`);
  }
}

// ---- notes ---------------------------------------------------------------------------
let nt;
$('notes').value = localStorage.getItem(PRE + '-notes') || '';
$('notes').oninput = () => {
  localStorage.setItem(PRE + '-notes', $('notes').value); $('nst').textContent = '';
  clearTimeout(nt);
  nt = setTimeout(() => fetch(`${API}/meta?k=${K}&id=${PRE}-notes`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ notes: $('notes').value, saved: new Date().toString() }) })
    .then((r) => ($('nst').textContent = r.ok ? 'saved ✓' : 'not saved (' + r.status + ')'), () => ($('nst').textContent = 'not saved (kept in this browser)')), 1500);
};

if (localStorage.getItem(PRE + '-seen')) $('how').open = false;
$('how').ontoggle = () => { if (!$('how').open) localStorage.setItem(PRE + '-seen', '1'); };
loadTakes().then(() => { show(Math.min(BITS.length, Math.max(1, cur))); for (const t of takes) if (!t.up) upload(t); }, () => show(1));
devices();
