// After dark. (Film it on park.html too: the people are in the same places,
// so the two can be laid over each other.)
var SHOT = {
  page: 'park.html?time=night',
  setup() {
    simulate(60);
    this.go = tour([
      { for: 10, at: [1300, 985], z: 0.5 },
      { for: 12, at: [1300, 1000], z: 1.3 },
      { for: 9, who: 'saxophonist', z: 2.8 },
      { for: 10, at: [1330, 470], z: 1.3 },
      { for: 9, who: 'picnicker', z: 2.2 },
      { for: 10, at: [800, 1200], z: 1.3 },
      { for: 9, who: 'kite-flyer', z: 1.7 },
      { for: 9, who: 'balloon-seller', doing: /selling/, z: 2.4 },
      { for: 9, who: 'juggler', z: 2.4 },
      { for: 16, at: [1300, 985], z: 0.5 },
    ]);
  },
  tick(i, v) { if (!this.go(v)) return 'end'; },
};
