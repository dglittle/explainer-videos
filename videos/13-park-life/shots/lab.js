// The lab: every character on one sheet, each in a cell, all on the same beat.
// A slow look down the page.
var SHOT = {
  page: 'lab.html?z=1.3',
  photo: true,
  tick(i, v) {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo(0, Math.min(max, 1500) * smooth((v - 2.5) / 11));
    if (v > 15) return 'end';
  },
};
