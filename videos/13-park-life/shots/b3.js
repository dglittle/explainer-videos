// Bit 3, "Who drew whom", from its third bar (the first two are the lab: b3a). One juggler, with
// the whole of characters/juggler.js beside them ("a little API for the characters"); then the nine
// guests, a bar each: three by Fable, three by Opus, three by Astra.
const SRC = [
 "// Four balls in the air. A good small example: one activity, one prop.",
 "Park.character('juggler', ({ pose, circle, PAL, TAU, chance, whim }) => ({",
 "  name: 'Juggler',",
 "  count: 3,",
 "  activities: {",
 "    juggle: {",
 "      venue: 'lawn',",
 "      label: 'juggling',",
 "      did: 'juggling',",
 "      why: 'off to juggle',",
 "      for: [90, 240],",
 "      pose(me, t) {",
 "        const o = pose();",
 "        const s = Math.sin(t * 8.8 + me.seed);",
 "        o.la = 0.55; o.le = 1.25 + s * 0.3;",
 "        o.ra = 0.75; o.re = 1.15 - s * 0.3;",
 "        o.ll = 0.2; o.rl = -0.25;",
 "        o.tilt = -1;",
 "        return o;",
 "      },",
 "      over(g, me, t, j) {",
 "        const cols = [PAL.white, PAL.ink, me.color, PAL.white];",
 "        for (let i = 0; i < 4; i++) {",
 "          const u = (t * 1.4 + i / 4 + me.seed) % 1;",
 "          const x = j.handL.x - 2 + Math.cos(u * TAU) * 6;",
 "          const y = j.handL.y - 3 - Math.sin(u * Math.PI) * 26;",
 "          circle(g, x, y, 2.3, cols[i]);",
 "        }",
 "      },",
 "    },",
 "  },",
 "  plan: () => ['juggle', chance(0.5) && whim(true)],",
 "}));"
];
var SHOT = {
  page: 'park.html',
  setup() {
    const B = PLAN.bits[3], b = BAR;
    this.t0 = 2 * b; this.len = B.len;
    startAt(72, B.g + this.t0);
    capTagSize = 15;
    cam.x = 1088; cam.y = 1084;
    this.jug = someone('juggler', /juggling/);
    const by = (who) => (p) => ['drawn by ' + who, p.kind.name];
    const F = by('Claude Fable'), O = by('Claude Opus'), A = by('Astra (OpenAI)');
    this.guests = cuts([
      { until: 5 * b, who: 'pogo', doing: /tricks/, from: [2019, 1174], z: 3.4, say: F },
      { until: 6 * b, who: 'pigeon-feeder', doing: /feeding/, from: [1038, 888], z: 3, say: F },
      { until: 7 * b, who: 'double-dutch', doing: /skipping/, from: [1231, 1165], z: 2.7, say: F },
      { until: 8 * b, who: 'tug-of-war', doing: /playing/, from: [2060, 1454], z: 2.3, say: O },
      { until: 9 * b, who: 'unicyclist', doing: /riding/, from: [1960, 1050], z: 3, say: O },
      { until: 10 * b, T: 248, who: 'majorette', doing: /marching/, from: [1160, 515], z: 3, say: O },
      { until: 11 * b, who: 'magician', doing: /rabbit/, from: [1543, 589], z: 3.2, say: A },
      { until: 12 * b, who: 'chess-player', doing: /^playing chess/, from: [1075, 645], z: 3, say: A },
      { until: 13 * b, T: 345, who: 'birdwatcher', doing: /watching birds/, from: [1375, 566], z: 3.3, say: A },
    ], 4 * b, B.g);
  },
  tick(i, v) {
    const vb = v + this.t0, b = BAR;
    if (vb >= this.len - 1e-6) return 'end';
    if (vb < 4 * b - 1e-6) {
      const c = vb - 2 * b, z = 5.4 * (1 + 0.05 * c / (2 * b)), j = this.jug;
      cam.z = z; cam.x = j.x - 330 / z; cam.y = j.y - 22 - 6 / z;
      codeCard('characters/juggler.js · the whole file', SRC, smooth(c / 0.25), (c - 0.1) / 1.5 * SRC.length);
      return;
    }
    if (!this.jumped) { this.jumped = true; codeCard('', [], 0); startAt(228, PLAN.bits[3].g + 4 * b); } // (later in the day, when the guests are all at it)
    if (!this.guests(vb)) return 'end';
  },
};
