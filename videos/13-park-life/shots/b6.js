// Bit 6, "On the shelf, for now": up and away from the band until the whole park is in the picture.
// Filmed by day and by night (one fades into the other), with where to find it written underneath.
var SHOT = {
  page: 'park.html',
  setup() { this.len = PLAN.bits[6].len; startAt(150, PLAN.bits[6].g); },
  tick(i, vb) {
    if (vb >= this.len - 1e-6) return 'end';
    camAlong(vb, [[0, 1300, 960, 1.7], [1, 1300, 960, 1.68], [12.6, 1300, 985, 0.5], [this.len, 1300, 985, 0.49]]);
    caption('open source · MIT licence', 'github.com/dglittle/park-life', smooth((vb - 1.7) / 0.5));
  },
};
