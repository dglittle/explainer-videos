var SHOT = {
  page: 'park.html?time=night',
  setup() {
    console.log('lamps', LAMPS.length, LAMPS.map((l) => Math.round(l.x) + ',' + Math.round(l.y)).join(' '));
    for (const T of [79, 85]) {
      simulate(T - time);
      for (const id of ['balloon-seller', 'saxophonist', 'trumpeter', 'painter', 'juggler', 'picnicker', 'reader'])
        console.log(T, id.padEnd(13), people.filter((p) => p.kind.id === id).map((p) => `${p.name}@${whereIs(p)} "${describe(p)}" L${lightAt(p.x, p.y).toFixed(1)}`).join('  '));
      // the lamps with most people in their light
      const n = LAMPS.map((l) => [people.filter((p) => Math.hypot((p.x - l.x) / l.rx, (p.y - l.y) / l.ry) < 1).length, Math.round(l.x), Math.round(l.y)]).sort((a, b) => b[0] - a[0]).slice(0, 10);
      console.log(T, 'busy lamps', n.map((a) => a.join(':')).join('  '));
    }
  },
  tick() { return 'end'; },
};
