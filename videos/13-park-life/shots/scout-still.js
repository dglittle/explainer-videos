// Stills of particular people at particular moments: is anything in the way?
var SHOT = {
  setup() {
    this.list = [];
    for (let T = 228; T <= 252; T += 4) this.list.push([T, 'majorette', 'Theo', 3.2]);
    this.list.push([240, 'majorette', 'Ines', 3.8], [240, 'majorette', 'June', 3.8]);
    for (const T of [100, 130, 160, 190, 280, 310, 340, 370]) this.list.push([T, 'birdwatcher', null, 3.2]);
    this.list.sort((a, b) => a[0] - b[0]);
  },
  tick(i) {
    const s = this.list[i];
    if (!s) return 'end';
    simulate(s[0] - time);
    const c = people.filter((p) => p.kind.id === s[1] && (s[2] ? p.name === s[2] : /watching/.test(describe(p))));
    const p = c[0];
    console.log(i, s[0], s[1], c.map((p) => `${p.name}@${whereIs(p)} "${describe(p)}"`).join('  '));
    if (p) { cam.x = p.x; cam.y = p.y - 30; cam.z = s[3]; caption(`T=${s[0]}`, p.name + ' ' + describe(p)); }
  },
};
