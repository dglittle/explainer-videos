// When is each guest kind (and a few others) actually at it, and well inside the park?
var SHOT = {
  setup() {
    const ids = (typeof WINTER !== 'undefined' && WINTER) ? ['ice-skater', 'snowman', 'snowball-fight', 'sledge', 'skier', 'chestnut-seller', 'reader'] : ['pogo', 'double-dutch', 'pigeon-feeder', 'unicyclist', 'majorette', 'tug-of-war', 'birdwatcher', 'magician', 'chess-player'];
    const inside = (p) => p.x > 260 && p.x < 2340 && p.y > 470 && p.y < 1500;
    const rows = Object.fromEntries(ids.map((id) => [id, '']));
    for (let T = 40; T <= 400; T += 10) {
      simulate(T - time);
      for (const id of ids) {
        const n = people.filter((p) => p.kind.id === id && inside(p) && !ELSEWHERE.test(describe(p))).length;
        rows[id] += n > 9 ? '+' : n || '.';
      }
    }
    console.log('T = 40, 50 … 400'.padEnd(16), '    |    |    |    |    |    |    |'.slice(0, 37));
    for (const id of ids) console.log(id.padEnd(16), rows[id]);
  },
  tick() { return 'end'; },
};
