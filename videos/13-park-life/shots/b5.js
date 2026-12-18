// Bit 5, "Night". Filmed twice with one camera: by day (until just after bar 3) and after dark; the
// cut wipes from one to the other on "give night time a try". Then in to the plaza and the band
// ("looks pretty good"), across to a picnic in a pool of lamplight ("the lights"), and, once Greg has
// finished, the street and the pond, two bars each.
var SHOT = {
  page: 'park.html?time=night',
  setup() {
    const B = PLAN.bits[5], b = BAR;
    this.len = B.len;
    this.night = typeof LAMPS !== 'undefined';
    startAt(60, B.g);
    this.after = cuts([
      { until: 13 * b, at: [1330, 478], z: 1.36, push: 0.06 },
      { until: 15 * b, at: [800, 1200], z: 1.3, push: 0.06 },
    ], 11 * b);
  },
  tick(i, vb) {
    const b = BAR;
    if (vb >= this.len - 1e-6 || (!this.night && vb > 3 * b + 0.2)) return 'end';
    if (vb < 11 * b - 1e-6)
      camAlong(vb, [[0, 1300, 985, 0.5], [3 * b, 1300, 985, 0.56], [9.6, 1300, 1000, 1.3], [10.6, 1300, 1000, 1.32], [13.6, 1345, 945, 2.6], [15.6, 1345, 945, 2.7],
        [17.4, 1170, 1150, 1.8], [19.2, 975, 1366, 2.5], [11 * b, 975, 1366, 2.64]]);
    else if (!this.after(vb)) return 'end';
  },
};
