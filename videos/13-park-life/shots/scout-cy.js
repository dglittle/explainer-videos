// Cy the stilt walker, second by second
var SHOT = { page: 'park.html', setup() { ui(); },
  tick(i) {
    simulate(78);
    let cy = null, was = '';
    for (let s = 0; s < 320; s++) {
      simulate(1);
      cy = cy || people.find((p) => p.kind.id === 'stilt-walker' && p.name === 'Cy' && time - p.since < 3);
      if (!cy) continue;
      const now = describe(cy) + ' [' + cy.log.join(', ') + ']';
      if (now !== was || s % 30 === 0) console.log(Math.round(time), whereIs(cy), now, people.includes(cy) ? '' : 'GONE');
      was = now;
      if (!people.includes(cy)) break;
    }
    return 'end';
  } };
