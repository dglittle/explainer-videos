// Who is doing what at a few moments (set TS in the page URL hash? no: edit here).
var SHOT = {
  setup() {
    for (const T of (window.TS || [101, 106])) {
      simulate(T - time);
      const by = {};
      for (const p of people) (by[p.kind.id] = by[p.kind.id] || []).push(p);
      console.log(`--- T=${T}  ${people.length} people`);
      for (const k of Object.keys(by).sort())
        console.log(k.padEnd(16), by[k].length, by[k].filter((p) => !ELSEWHERE.test(describe(p))).slice(0, 4).map((p) => `${p.name}@${whereIs(p)} "${describe(p)}"`).join('  '));
    }
  },
  tick() { return 'end'; },
};
