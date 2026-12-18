// The last look: from the band, slowly up and away until the whole park is in
// the picture, and stay there. (Film it by day and by night; one fades into the other.)
var SHOT = {
  page: 'park.html',
  setup() { simulate(150); },
  tick(i, v) {
    camAlong(v, [[0, 1300, 960, 1.7], [8, 1300, 965, 1.6], [50, 1300, 985, 0.5]]);
    if (v > 100) return 'end';
  },
};
