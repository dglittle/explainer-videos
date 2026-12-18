// What are these kinds doing at these moments?
var SHOT = {
  setup() {
    for (const T of [228, 232, 236, 240, 244, 250]) {
      simulate(T - time);
      for (const id of ['juggler', 'pogo', 'pigeon-feeder', 'majorette', 'magician', 'unicyclist'])
        console.log(T, id.padEnd(13), people.filter((p) => p.kind.id === id).map((p) => `${p.name}@${whereIs(p)} "${describe(p)}"`).join('  '));
    }
  },
  tick() { return 'end'; },
};
