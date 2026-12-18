# The park's band: trumpet, tenor sax, bass and drums (no piano), 107 beats a minute like the
# one on the bandstand. Written to the video's plan (final/plan.json): walking bass and brushes
# all the way through; the horns only where Greg is not talking.
#   python3 band.py plan.json OUTDIR   →  OUTDIR/rhythm.mid, OUTDIR/lead.mid
import sys, json, struct, random, os
plan = json.load(open(sys.argv[1])); out = sys.argv[2]
os.makedirs(out, exist_ok=True)
BPM = 107; BEAT = 60 / BPM
rnd = random.Random(107)

def pos(x, swing=0.64):
    """seconds at eighth-note x (from the start); the off-beat eighths come late"""
    i = int(x // 1); f = x - i
    at = lambda k: (k // 2 + (swing if k % 2 else 0)) * BEAT
    return at(i) + (at(i + 1) - at(i)) * f

class Track:
    def __init__(self): self.ev = []
    def raw(self, t, *b): self.ev.append((max(0, t), bytes(b)))
    def setup(self, ch, prog, vol=100, pan=64, rev=40):
        self.raw(0, 0xC0 | ch, prog); self.raw(0, 0xB0 | ch, 7, vol); self.raw(0, 0xB0 | ch, 10, pan); self.raw(0, 0xB0 | ch, 91, rev)
    def note(self, ch, key, bar, e, ln, vel, swing=0.64, late=0.0, gap=0.03):
        """bar, eighth within it, length in eighths"""
        t0 = pos(bar * 8 + e, swing) + late + rnd.uniform(-0.006, 0.006)
        t1 = pos(bar * 8 + e + ln, swing) - gap
        v = max(1, min(127, round(vel + rnd.uniform(-5, 5))))
        self.raw(t0, 0x90 | ch, key, v); self.raw(max(t1, t0 + 0.05), 0x80 | ch, key, 0)
    def write(self, path):
        ev = sorted(self.ev, key=lambda e: (e[0], e[1][0] & 0xF0 != 0x80))  # (note-offs first at the same instant)
        data = b'\x00\xff\x51\x03' + struct.pack('>I', round(60e6 / BPM))[1:]
        tick = 0
        for t, b in ev:
            k = round(t / BEAT * 480); d = k - tick; tick = k
            vl = [d & 0x7F]; d >>= 7
            while d: vl.insert(0, (d & 0x7F) | 0x80); d >>= 7
            data += bytes(vl) + b
        data += b'\x00\xff\x2f\x00'
        open(path, 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 480) + b'MTrk' + struct.pack('>I', len(data)) + data)

# --- the changes ---------------------------------------------------------------
F7, Bb7, C7, D7, A7 = (5, '7'), (10, '7'), (0, '7'), (2, '7'), (9, '7')
Gm7, Dm7, Cm7 = (7, 'm7'), (2, 'm7'), (0, 'm7')
Bb6, BbM7 = (10, '6'), (10, 'M7')
blues = [[F7], [Bb7], [F7], [F7], [Bb7], [Bb7], [F7], [D7], [Gm7], [C7], [F7, D7], [Gm7, C7]]
changes = (blues + [[F7], [D7], [Gm7], [C7]]                              # 0   bit 1, Greg
           + [[F7], [Bb7], [F7], [C7], [Bb7], [F7, C7]]                   # 16  the head, six bars
           + blues                                                        # 22  bit 2, Greg
           + blues                                                        # 34  the head, a whole chorus (Cy's day out)
           + blues[:11] + [[Gm7], [C7]]                                   # 46  bit 3, Greg (13 bars)
           + [[F7], [Bb7], [F7], [D7], [Gm7], [C7], [Cm7], [F7]]          # 59  bit 4, Greg
           + [[Bb6], [Gm7], [Cm7], [F7], [Bb6], [Gm7], [Cm7, F7], [Bb6, A7]]   # 67  winter, in B flat
           + [[Dm7], [Dm7], [Gm7], [Gm7], [Dm7], [Dm7], [BbM7], [A7], [Dm7], [Gm7], [A7]]  # 75  night, D minor, Greg
           + [[Dm7], [Gm7], [BbM7], [C7]]                                 # 86  night, the horns
           + [[F7], [Bb7], [F7, D7], [Gm7, C7], [F7], [C7]]               # 90  bit 6, Greg
           + [[F7]])                                                      # 96  the last note
assert len(changes) == 97, len(changes)
HEADS = [(16, 22), (34, 46)]; WINTER = (67, 75); NIGHT = (75, 90); LAST = 96
kind = lambda b: 'head' if any(a <= b < z for a, z in HEADS) else 'winter' if WINTER[0] <= b < WINTER[1] else 'night' if NIGHT[0] <= b < NIGHT[1] else 'talk'
TONES = {'7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), '6': (0, 4, 7, 9), 'M7': (0, 4, 7, 11)}

# --- rhythm: bass and drums -----------------------------------------------------
R = Track()
BASS, DR = 0, 9
R.setup(BASS, 32, vol=112, pan=58, rev=20); R.setup(DR, 40, vol=100, pan=70, rev=35)   # acoustic bass; brush kit
def near(pc, to, lo=29, hi=50):
    c = [k for k in range(lo, hi + 1) if k % 12 == pc]
    return min(c, key=lambda k: (abs(k - to), k))
last = 41
for b in range(96):
    ch = changes[b]; nxt = changes[b + 1][0][0]; k = kind(b)
    vel = {'talk': 86, 'head': 100, 'winter': 94, 'night': 80}[k]
    if k == 'night':                       # two in a bar: root, fifth
        for i, (root, q) in enumerate(ch if len(ch) == 2 else ch * 2):
            n = near(root if (i == 0 or len(ch) == 2) else (root + 7) % 12, last if i else 36)
            R.note(BASS, n, b, i * 4, 3.7, vel + (6 if i == 0 else 0)); last = n
        if b % 2: R.note(BASS, near(nxt, last) + rnd.choice((-1, 1)), b, 7, 0.9, vel - 14)
        continue
    for h, (root, q) in enumerate(ch):     # four in a bar
        tones = [(root + t) % 12 for t in TONES[q]]
        target = nxt if h == len(ch) - 1 else ch[1][0]
        n1 = near(root, last if b else 41)
        if len(ch) == 2:
            line = [n1, None]
        else:
            n2 = near(rnd.choice([tones[1], tones[2], (root + 2) % 12]), n1 + rnd.choice((-3, 3)))
            n3 = near(rnd.choice([tones[2], tones[1], tones[3]]), n2 + rnd.choice((-2, 3)))
            if n3 == n2: n3 = near(tones[3], n2 + 3)
            line = [n1, n2, n3, None]
        t = near(target, line[-2])
        line[-1] = t + (1 if (t - 1 < 28 or (t <= line[-2] and t + 1 != line[-2])) else -1)   # a half step from where we're going
        for i, n in enumerate(line):
            R.note(BASS, n, b, h * 4 + i * (2 if len(line) == 4 or len(ch) == 2 else 2), 1.9, vel + (7 if i == 0 else rnd.choice((-4, 0, 3))), late=0.004)
        last = line[-1]
R.note(BASS, 29, LAST, 0, 3, 118); R.note(BASS, 41, LAST, 0, 3, 100)

RIDE, HH, KICK, SN, RIM, CRASH, SLEIGH, SLAP = 51, 44, 36, 38, 37, 49, 83, 39
for b in range(96):
    k = kind(b); rv = {'talk': 50, 'head': 70, 'winter': 60, 'night': 38}[k]
    for e in ((0, 2, 4, 6) if k == 'night' else (0, 2, 3, 4, 6, 7)):
        R.note(DR, RIDE, b, e, 0.5, rv + (10 if e in (2, 6) else -12 if e % 2 else 0))
    for e in (2, 6): R.note(DR, HH, b, e, 0.5, {'talk': 52, 'head': 68, 'winter': 60, 'night': 40}[k])
    if k == 'talk':
        for e in rnd.sample([1, 3, 5, 7], rnd.choice((1, 1, 2))): R.note(DR, SN, b, e, 0.5, rnd.randint(28, 40))
    if k == 'head':
        R.note(DR, KICK, b, 0, 0.5, 62)
        for e in rnd.sample([3, 5, 7], 2): R.note(DR, SN, b, e, 0.5, rnd.randint(48, 66))
        if rnd.random() < 0.5: R.note(DR, KICK, b, rnd.choice((5, 7)), 0.5, 55)
    if k == 'winter':
        for e in range(8): R.note(DR, SLEIGH, b, e, 0.5, 74 if e % 2 == 0 else 50)
        R.note(DR, KICK, b, 0, 0.5, 50)
    if 50 <= b < 59: R.note(DR, RIM, b, 0, 0.5, 78)          # bit 3: a new guest on every bar
def fill(b, loud=1.0):   # into the bar after b: a triplet on four, then a crash
    for i, v in enumerate((58, 70, 86)): R.raw(pos(b * 8 + 6) + i * BEAT / 3, 0x99, SN, round(v * loud)), R.raw(pos(b * 8 + 6) + i * BEAT / 3 + 0.08, 0x89, SN, 0)
    R.raw(pos(b * 8 + 8), 0x99, CRASH, round(84 * loud)); R.raw(pos(b * 8 + 8) + 1.5, 0x89, CRASH, 0)
    R.raw(pos(b * 8 + 8), 0x99, KICK, round(90 * loud)); R.raw(pos(b * 8 + 8) + 0.1, 0x89, KICK, 0)
fill(15); fill(33); fill(45, 0.8); fill(66, 0.8); fill(95, 1.2)
R.write(os.path.join(out, 'rhythm.mid'))

# --- the horns (and the bells) ----------------------------------------------------
L = Track()
TP, SAX, VIB, GLK = 1, 2, 3, 4
L.setup(TP, 59, vol=104, pan=40, rev=55); L.setup(SAX, 66, vol=98, pan=88, rev=50)   # muted trumpet, tenor sax
L.setup(VIB, 11, vol=84, pan=64, rev=70); L.setup(GLK, 9, vol=70, pan=50, rev=70)
C4 = 60
N = dict(F4=65, G4=67, Ab4=68, A4=69, Bb4=70, C5=72, D5=74, Eb5=75, E5=76, F5=77, Fs5=78, G5=79, Ab5=80, A5=81, Bb5=82, C6=84, D6=86,
         D4=62, Eb4=63, E4=64, Bb3=58, A3=57, Cs5=73, B4=71)
def horns(bar, fig, vel=96, sw=0.62, tp=True, sax=True, glk=False, drop=0):
    for e, name, ln in fig:
        k = N[name] - drop
        acc = 8 if ln >= 2 else 0
        if tp: L.note(TP, k, bar, e, ln, vel + acc, swing=sw, gap=0.045)
        if sax: L.note(SAX, k - 12, bar, e, ln, vel - 6 + acc, swing=sw, late=0.008, gap=0.05)
        if glk: L.note(GLK, k + 12, bar, e, ln, vel - 22, swing=sw)
PICK = [(5, 'F4', 1), (6, 'Ab4', 1), (7, 'A4', 1)]
A1 = [(0, 'C5', 1), (1, 'D5', 1), (2, 'F5', 2.6), (5, 'D5', 1), (6, 'C5', 1.6)]
A2 = [(1, 'Ab4', 1), (2, 'A4', 1), (3, 'C5', 1), (4, 'F4', 3)]
A2x = [(1, 'Ab4', 1), (2, 'A4', 1), (3, 'C5', 1), (4, 'Eb5', 3)]
B1 = [(0, 'C5', 1), (1, 'D5', 1), (2, 'F5', 2.6), (5, 'D5', 1), (6, 'Bb4', 1.6)]
B2 = [(1, 'Ab4', 1), (2, 'Bb4', 1), (3, 'D5', 1), (4, 'F4', 3)]
B2up = [(1, 'Ab4', 1), (2, 'Bb4', 1), (3, 'D5', 1), (4, 'F5', 3)]
D7f = [(1, 'A4', 1), (2, 'C5', 1), (3, 'D5', 1), (4, 'Fs5', 3)]
G1 = [(0, 'G5', 1), (1, 'F5', 1), (2, 'D5', 2.6), (5, 'Bb4', 1), (6, 'G4', 1.6)]
C1 = [(0, 'E5', 1), (1, 'G5', 1), (2, 'Bb5', 2.6), (5, 'G5', 1), (6, 'E5', 1.6)]
Bb1 = [(0, 'D5', 1), (1, 'F5', 1), (2, 'Ab5', 2.6), (5, 'F5', 1), (6, 'D5', 1.6)]
T1 = [(0, 'F5', 1), (1, 'D5', 1), (2, 'C5', 1.6), (4, 'A4', 1), (5, 'C5', 1), (6, 'D5', 1.6)]
T2 = [(0, 'D5', 1), (1, 'F5', 1), (2, 'G5', 1.6), (4, 'E5', 1), (5, 'D5', 1), (6, 'C5', 1.5)]
T2b = [(0, 'C5', 1), (1, 'D5', 1), (2, 'F5', 1.6), (4, 'G5', 1), (5, 'E5', 1), (6, 'C5', 1.5)]
BUTTON = [(0, 'F5', 0.9)]

# the head, six bars (bit 1: three people, two bars each)
horns(15, PICK)
for i, fig in enumerate([A1, B2up, A1, C1, Bb1, T2b]): horns(16 + i, fig)
horns(22, BUTTON, vel=90)
# a whole chorus (bit 2: Cy's day at the park, quickly)
horns(33, PICK)
for i, fig in enumerate([A1, A2, A1, A2x, B1, B2, A1, D7f, G1, C1, T1, T2]): horns(34 + i, fig, vel=98)
horns(46, BUTTON, vel=90)
# bit 3: a small stab as each author's three begin (Greg is talking: these sit low)
for b in (50, 53, 56): horns(b, [(0, 'A4', 0.7)], vel=70, sax=False), L.note(SAX, N['Eb4'], b, 0, 0.7, 66)
# winter: a tune in B flat, the bells an octave up, the sax holding the middle
W = [[(0, 'D5', 2), (2, 'F5', 2), (4, 'Bb5', 4)],
     [(0, 'A5', 2), (2, 'G5', 2), (4, 'D5', 4)],
     [(0, 'Eb5', 2), (2, 'G5', 2), (4, 'C6', 3), (7, 'Bb5', 1)],
     [(0, 'A5', 4), (4, 'F5', 2), (6, 'Eb5', 2)],
     [(0, 'D5', 2), (2, 'F5', 2), (4, 'Bb5', 3), (7, 'C6', 1)],
     [(0, 'D6', 3), (3, 'C6', 1), (4, 'Bb5', 2), (6, 'G5', 2)],
     [(0, 'C6', 2), (2, 'Bb5', 1), (3, 'G5', 1), (4, 'A5', 2), (6, 'C6', 2)],
     [(0, 'Bb5', 3.5)]]
for i, fig in enumerate(W):
    horns(67 + i, fig, vel=88, sax=False, glk=True, drop=12)
    for h, name in enumerate({0: ['D4'], 1: ['F4'], 2: ['Eb4'], 3: ['Eb4'], 4: ['D4'], 5: ['F4'], 6: ['Eb4', 'Eb4'], 7: ['D4']}[i]):
        L.note(SAX, N[name], 67 + i, h * 4, 7.6 if i != 6 else 3.7, 62)
# night: vibraphone under Greg, then the horns, slow
VOICE = {'Dm7': (65, 69, 72, 76), 'Gm7': (65, 70, 74), 'BbM7': (65, 69, 74), 'A7': (67, 73, 76), 'C7': (64, 70, 74)}
names = {Dm7: 'Dm7', Gm7: 'Gm7', BbM7: 'BbM7', A7: 'A7', C7: 'C7'}
for b in range(75, 90):
    for k in VOICE[names[changes[b][0]]]: L.note(VIB, k, b, 0, 7.5, 54 if b < 86 else 60)
NT = [[(0, 'A4', 3), (3, 'C5', 1), (4, 'D5', 4)],
      [(0, 'F5', 5), (5, 'E5', 1), (6, 'D5', 2)],
      [(0, 'D5', 2), (2, 'F5', 2), (4, 'A5', 4)],
      [(0, 'G5', 4), (4, 'E5', 2), (6, 'D5', 1), (7, 'C5', 1)]]
for i, fig in enumerate(NT):
    horns(86 + i, fig, vel=84, sax=False)
    horns(86 + i, [f for f in fig if f[2] >= 2], vel=70, tp=False)   # the sax only on the long notes
# the end: two notes up to it, and the last one
horns(95, [(6, 'C5', 1), (7, 'E5', 1)], vel=92)
for k, v in ((N['F5'], 118), (N['A4'], 104), (N['Eb5'], 100)): L.note(TP if k == N['F5'] else SAX, k if k == N['F5'] else k - 12, LAST, 0, 2.2, v)
L.note(VIB, 65, LAST, 0, 3, 90); L.note(VIB, 69, LAST, 0, 3, 90); L.note(VIB, 75, LAST, 0, 3, 86); L.note(VIB, 79, LAST, 0, 3, 86)
L.write(os.path.join(out, 'lead.mid'))
print('bars', len(changes) - 1, 'seconds', round(pos(96 * 8), 2), 'plan end', plan['end'])
