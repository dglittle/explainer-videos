// Who is where, a few minutes in: every kind, with where its people are and what they're doing.
var SHOT = {
  setup() {
    for (const T of [120, 240]) {
      simulate(T - time);
      const by = {};
      for (const p of people) (by[p.kind.id] = by[p.kind.id] || []).push(p);
      console.log(`--- T=${T}  ${people.length} people`);
      for (const k of Object.keys(by).sort())
        console.log(k.padEnd(16), by[k].length, by[k].slice(0, 5).map((p) => `${p.name}@${whereIs(p)} "${describe(p)}"`).join('  '));
    }
  },
  tick() { return 'end'; },
};
