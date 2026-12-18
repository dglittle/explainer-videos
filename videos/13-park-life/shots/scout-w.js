var SHOT = {
  setup() {
    for (const T of [125, 135, 143]) {
      simulate(T - time);
      const by = {};
      for (const p of people) (by[p.kind.id] = by[p.kind.id] || []).push(p);
      console.log(`--- T=${T}  ${people.length} people`);
      for (const k of ['ice-skater', 'snowball-fight', 'snowman', 'sledge', 'skier', 'chestnut-seller', 'rower'])
        if (by[k]) console.log(k.padEnd(16), by[k].length, by[k].filter((p) => !ELSEWHERE.test(describe(p))).slice(0, 5).map((p) => `${p.name}@${whereIs(p)} "${describe(p)}"`).join('  '));
    }
  },
  tick() { return 'end'; },
};
