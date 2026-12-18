// The same park in winter: the pond is a rink, there are snowmen going up and
// a snowball fight, sledges, skiers, chestnuts and cocoa.
var SHOT = {
  page: 'park.html?season=winter',
  setup() {
    simulate(150);
    this.go = tour([
      { for: 9, at: [1300, 985], z: 0.5 },
      { for: 11, who: 'ice-skater', doing: /skating/, z: 1.5, say: nameAndDoing },
      { for: 10, who: 'snowball-fight', doing: /snowball/, z: 2, say: nameAndDoing },
      { for: 9, who: 'skier', doing: /skiing/, z: 2.4, say: nameAndDoing },
      { for: 9, who: 'sledge', doing: /sledge/, z: 2.5, say: nameAndDoing },
      { for: 9, who: 'chestnut-seller', z: 2.6, say: nameAndDoing },
      { for: 10, at: [1300, 1000], z: 1.3 },
      { for: 11, who: 'snowman', doing: /snowman/, z: 2.6, say: nameAndDoing },
      { for: 8, who: null, doing: /cocoa/, z: 2.6, say: nameAndDoing },
      { for: 16, at: [1300, 985], z: 0.5 },
    ]);
  },
  tick(i, v) { if (!this.go(v)) return 'end'; },
};
