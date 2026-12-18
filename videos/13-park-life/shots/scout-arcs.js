// Who walks in during the first two minutes, what do they get up to, and when do they go home?
var SHOT = { page: 'park.html', setup() { ui(); },
  tick(i) {
    const seen = new Map(), known = new Set(people);
    for (let s = 0; s < 900; s++) {
      simulate(1, (p) => { const r = seen.get(p); if (r) { r.left = Math.round(time); r.log = p.log.join(', '); } personGone(p); });
      for (const p of people) if (!known.has(p)) { known.add(p); if (time < 150) seen.set(p, { name: p.name, kind: p.kind.id, at: Math.round(time), from: whereIs(p), plan: plan(p), party: p.party ? p.party.members ? p.party.members.length : 1 : 0 }); }
    }
    for (const r of seen.values()) console.log(`${r.name.padEnd(6)} ${r.kind.padEnd(14)} in ${String(r.at).padStart(3)} @${r.from.padEnd(9)} out ${r.left || '—'} (${r.left ? r.left - r.at : '?'}s) party ${r.party} | ${r.log || ''}`);
    return 'end';
  } };
