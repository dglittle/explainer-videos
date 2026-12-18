// A wander round the summer park: the whole of it, then the trumpet player
// (the shirt!), the band and its dancers, and one person after another.
var SHOT = {
  page: 'park.html',
  setup() {
    simulate(60);
    this.go = tour([
      { for: 8, at: [1300, 985], z: 0.5 },
      { for: 13, who: 'trumpeter', z: 3, say: nameAndDoing },
      { for: 10, at: [1300, 1010], z: 1.25 },
      { for: 9, who: 'dancer', doing: /dancing/, z: 2.6, say: nameAndDoing },
      { for: 9, who: 'yogi', z: 2, say: nameAndDoing },
      { for: 10, who: 'rower', doing: /rowing/, z: 1.7, say: nameAndDoing },
      { for: 9, who: 'kite-flyer', z: 1.6, say: nameAndDoing },
      { for: 9, who: 'painter', z: 2.6, say: nameAndDoing },
      { for: 9, who: 'picnicker', z: 2.4, say: nameAndDoing },
      { for: 9, who: 'dog-walker', doing: /walking/, z: 2.4, say: nameAndDoing },
      { for: 9, who: 'taichi', z: 2, say: nameAndDoing },
      { for: 9, who: 'juggler', z: 2.6, say: nameAndDoing },
      { for: 12, at: [1300, 620], z: 0.8 },
      { for: 16, at: [1300, 985], z: 0.5 },
    ]);
  },
  tick(i, v) { if (!this.go(v)) return 'end'; },
};
