// Bit 4, "Winter". Filmed twice with one camera: on park.html (the pond, with rowing boats, until
// just after bar 8) and on park.html?season=winter (the same pond as a rink; the cut wipes from one
// to the other as Greg says "so here's winter"). Then winter on its own: the skaters, a snowball
// fight, snowmen going up, a sledge; two bars each.
var SHOT = {
  page: 'park.html',
  setup() {
    const B = PLAN.bits[4], b = BAR;
    this.len = B.len;
    this.winter = typeof WINTER !== 'undefined' && WINTER;
    startAt(this.winter ? 220 : 140, B.g);
    this.after = cuts([
      { until: 12 * b, who: 'snowball-fight', doing: /snowball/, from: [1030, 590], z: 2.5, say: nameAndDoing },
      { until: 14 * b, who: 'snowman', doing: /building/, from: [1085, 1069], z: 2.9, say: nameAndDoing },
      { until: 16 * b, who: 'sledge', doing: /pulling/, from: [1459, 826], z: 2.9, say: nameAndDoing },
    ], 10 * b);
  },
  tick(i, vb) {
    const b = BAR;
    if (vb >= this.len - 1e-6 || (!this.winter && vb > 8 * b + 0.2)) return 'end';
    if (vb < 10 * b - 1e-6) {
      camAlong(vb, [[0, 770, 1185, 1.8], [8 * b, 800, 1195, 1.36], [10 * b, 806, 1197, 1.28]]);
      if (this.winter && vb > 8 * b + 0.5) caption('the same pond', 'skating on it', Math.min(smooth((vb - 8 * b - 0.5) / 0.4), smooth((10 * b - 0.1 - vb) / 0.3)));
    } else if (!this.after(vb)) return 'end';
  },
};
