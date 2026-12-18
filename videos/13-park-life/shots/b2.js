// Bit 2, "Everyone has a day out". Three people going round and round ("doing whatever they're
// doing forever"), then one whole visit: Cy the stilt walker arrives at the south gate, we click on
// them ("they enter from the outside") and stay with them, very quickly through the long parts,
// until they go down into the metro ("and then they leave"). Then the camera pulls back.
var SHOT = {
  page: 'park.html',
  setup() {
    const B = PLAN.bits[2], b = BAR;
    this.len = B.len;
    ui();
    startAt(67.3, B.g);
    this.loops = cuts([
      { until: 2 * b, who: 'hula-hooper', from: [1256, 566], z: 3.2, say: nameAndDoing },
      { until: 3 * b, who: 'juggler', from: [1088, 1084], z: 3.2, say: nameAndDoing },
      { until: 4 * b, who: 'yogi', from: [700, 880], z: 2.4, say: nameAndDoing },
    ]);
    this.cy = null; this.gone = -1;
  },
  // how fast the park runs at each moment of Cy's visit (park seconds → ×)
  pace(T) {
    const ks = [[86.2, 1], [92, 6], [184, 30], [188, 6], [189.5, 2], [192.5, 1], [262, 30], [274, 6], [277.5, 2], [280.5, 1], [370, 30], [398, 8], [401, 3], [500, 2]];
    for (const [until, n] of ks) if (T < until) return n;
    return 1;
  },
  tick(i, vb) {
    if (vb >= this.len) return 'end';
    if (vb < 4 * BAR - 1e-6) return void this.loops(vb);
    if (!this.arc) { this.arc = true; caption(); ui({ card: true, followCard: true }); }
    const v = vb - 4 * BAR + 5.26, T = time; // v: seconds on the visit's own clock (the click comes at 12.6)
    const cy = this.cy = this.cy || people.find((p) => p.kind.id === 'stilt-walker' && p.name === 'Cy' && T - p.since < 6);

    if (T < 83.6) {
      // the south gate, a little way back; the pointer finds Cy waiting at the kerb
      camAlong(v, [[0, 1380, 1340, 0.94], [12.6, 1318, 1340, 1.04]]);
      if (v > 8.6 && cy) {
        const s = toScreen(cy.x, cy.y - 34), u = smooth((v - 8.6) / 2.2);
        pointer(700 + (s.x - 700) * u, 250 + (s.y - 250) * u);
        if (u < 0.93) mouse.x = mouse.y = -1; // (no hover labels for the people it passes on the way)
      }
      this.click = v;
    } else if (this.gone < 0) {
      if (!follow && people.includes(cy) && T < 90) clickPerson(cy);
      const c = v - this.click; // seconds since the click
      clickRing(c / 0.45);
      if (c < 0.9) { const s = toScreen(cy.x, cy.y - 34); pointer(s.x, s.y); }
      else if (c < 3.6) {
        // over to the park's own speed button, and press it
        const s = toScreen(cy.x, cy.y - 34), [bx, by] = centreOf('speed'), u = smooth((c - 0.9) / 1.3);
        if (!this.from) this.from = [s.x, s.y];
        pointer(this.from[0] + (bx - this.from[0]) * u, this.from[1] + (by + 3 - this.from[1]) * u);
        if (c > 2.5 && speed === 1) { speedEl.click(); this.press = v; }
        if (this.press) clickRing((v - this.press) / 0.45);
      } else if (c < 4.6) { const [bx, by] = centreOf('speed'), u = smooth(c - 3.6); pointer(bx + 60 * u, by + 3 + 90 * u); clickRing(2); }
      else pointer(null);
      if (c > 3.6) speedTo(this.pace(T));
      // closer when we're watching, further back when we're hurrying
      const want = speed > 6 ? 1.3 : 2;
      if (c > 3.6 && Math.abs(cam.z - want) > 0.03 && !zoomGoal) zoomGoal = want;
      if (!people.includes(cy)) { this.gone = vb; speedTo(1); console.log(`Cy gone at ${vb.toFixed(2)} s of the bit (T=${T.toFixed(1)}); ${(this.len - vb).toFixed(2)} s left`); }
    } else {
      // "So long": hold on the farewell, then drift back out over the park
      const g = vb - this.gone;
      if (g > 4.4) ui();
      if (!this.out) this.out = [cam.x, cam.y, cam.z];
      camAlong(g, [[3.2, ...this.out], [this.len - this.gone, 1300, 800, 0.66]]);
    }
  },
};
