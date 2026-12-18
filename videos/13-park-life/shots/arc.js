// One whole visit. Cy the stilt walker comes up from the south at 1:19, waits
// for the light, stalks round the loop, dances to the band, twirls a ribbon,
// and takes the metro home at 6:25. We click on them at the kerb and stay
// with them, quickly through the long bits. Then the camera pulls back.
var SHOT = {
  page: 'park.html',
  setup() {
    ui({ card: true, followCard: true });
    simulate(71);
    this.cy = null; this.v = 0; this.gone = -1;
  },
  // how fast the park runs at each moment of Cy's visit (park seconds → ×)
  pace(T) {
    const ks = [[86.2, 1], [96, 4], [184, 12], [188, 4], [195, 1], [262, 12], [271.5, 4], [278.5, 1], [366, 12], [373, 4], [377.5, 2]];
    for (const [until, n] of ks) if (T < until) return n;
    return 1;
  },
  tick(i) {
    const v = (this.v += DT), T = time; // v: seconds of film so far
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
      const want = speed > 4 ? 1.3 : 2;
      if (c > 3.6 && Math.abs(cam.z - want) > 0.03 && !zoomGoal) zoomGoal = want;
      if (!people.includes(cy)) { this.gone = v; speedTo(1); }
    } else {
      // "So long": hold on the farewell, then drift back out over the park
      const g = v - this.gone;
      if (g > 5.6) ui();
      if (!this.out) this.out = [cam.x, cam.y, cam.z];
      camAlong(g, [[4.2, ...this.out], [17, 1300, 760, 0.62]]);
      if (g > 30) return 'end';
    }
  },
};
