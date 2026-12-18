// The guest characters, three each from Fable, Opus and Astra, with the band
// (everyone hears the same beat) to start.
var SHOT = {
  page: 'park.html',
  setup() {
    simulate(205);
    const by = (who) => (p) => ['drawn by ' + who, p.kind.name];
    this.go = tour([
      { for: 9, at: [1296, 950], z: 2.2, say: ['one beat for everyone', '107 beats a minute'] },
      { for: 9, who: 'majorette', doing: /twirling|marching|leading/, z: 2.8, say: by('Opus') },
      { for: 10, who: 'tug-of-war', doing: /playing/, z: 2.3, say: by('Opus') },
      { for: 9, who: 'unicyclist', z: 2.6, say: by('Opus') },
      { for: 9, who: 'pogo', doing: /tricks/, z: 2.8, say: by('Fable') },
      { for: 10, who: 'double-dutch', doing: /skipping/, z: 2.5, say: by('Fable') },
      { for: 9, who: 'pigeon-feeder', doing: /feeding/, z: 2.6, say: by('Fable') },
      { for: 9, who: 'magician', doing: /rabbit|trick|conjur/, z: 2.8, say: by('Astra') },
      { for: 9, who: 'chess-player', doing: /playing/, z: 2.6, say: by('Astra') },
      { for: 9, who: 'birdwatcher', doing: /watching|looking/, z: 2.6, say: by('Astra') },
      { for: 14, at: [1300, 985], z: 0.55 },
    ]);
  },
  tick(i, v) { if (!this.go(v)) return 'end'; },
};
