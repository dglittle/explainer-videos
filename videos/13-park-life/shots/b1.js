// Bit 1, "The shirt". Starts so close to the trumpet player that it is only shapes; by the time
// Greg says "trumpet player" it is one; then the band, then back and back until it is the whole
// park ("and this is that park": the title). Then three people, two bars each.
var SHOT = {
  page: 'park.html',
  setup() {
    startAt(60, 0);
    const b = BAR;
    this.after = cuts([
      { until: 18 * b, who: 'dancer', doing: /dancing/, from: [1300, 1060], z: 3.1, say: nameAndDoing },
      { until: 20 * b, who: 'taichi', doing: /tai chi/, z: 2.3, say: nameAndDoing },
      { until: 22 * b, who: 'kite-flyer', doing: /flying/, z: 1.5, dy: -40, say: nameAndDoing },
    ], 16 * b);
  },
  tick(i, v) {
    if (v < 16 * BAR) {
      camAlong(v, [[0, 1318, 925, 7], [1.2, 1318, 925, 6.8], [9.4, 1312, 936, 3.1], [16.5, 1298, 952, 2], [27.6, 1300, 985, 0.5], [16 * BAR, 1300, 985, 0.54]]);
      bigCard('a park full of people, drawn by code', 'PARK |LIFE', Math.min(smooth((v - 32.1) / 0.5), smooth((16 * BAR - 0.15 - v) / 0.4)));
    } else if (!this.after(v)) return 'end';
  },
};
