// Bit 3, its first two bars: the lab's sheet of everyone in the park, sliding down the page.
var SHOT = {
  page: 'lab.html?z=1.3',
  photo: true,
  tick(i, v) {
    if (v >= 2 * BAR - 1e-6) return 'end';
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo(0, Math.min(max, 60 + 760 * (v / (2 * BAR))));
  },
};
