import test from 'node:test';
import assert from 'node:assert/strict';
import { NIGHTS, NAMES, MAX_STONES } from '../js/content.js';
import * as S from '../js/sim.js';

// A test player moves the torch towards the nearest gnome it has noticed, at finger speed.
// It notices a gnome near the beam at once, and one elsewhere in the dark after `notice` seconds.
function play(night, { speed = 70, react = 0, notice = 2, easy = false, seed = 1, limit = 900, stones = [] } = {}) {
  const s = S.createNight(night, { seed, easy, stones });
  let wait = 0, target = null;
  const born = new Map();
  while (!s.over && s.t < limit) {
    for (const g of S.active(s)) if (!born.has(g)) born.set(g, s.t);
    if ((wait -= S.DT) <= 0) {
      const left = S.active(s).filter(g => s.t - born.get(g) >= notice || Math.hypot(g.x - s.beam.x, g.y - s.beam.y) < s.beam.r * 2);
      target = left.length ? left.reduce((a, b) => Math.hypot(a.x - s.beam.x, a.y - s.beam.y) < Math.hypot(b.x - s.beam.x, b.y - s.beam.y) ? a : b) : null;
      wait = react;
    }
    if (target && target.state !== 'caught') {
      const c = S.gnomeCentre(target), dx = c.x - s.beam.x, dy = c.y - s.beam.y, d = Math.hypot(dx, dy), v = speed * S.DT;
      if (d > v) S.setBeam(s, s.beam.x + dx / d * v, s.beam.y + dy / d * v); else S.setBeam(s, c.x, c.y);
    }
    S.step(s);
    s.events.length = 0;
  }
  return s;
}

test('there is one unique name for every gnome', () => {
  const total = NIGHTS.reduce((n, d) => n + d.gnomes.length, 0);
  assert.equal(NAMES.length, total);
  assert.equal(new Set(NAMES).size, total);
  assert.deepEqual(NIGHTS.map(d => d.gnomes.length), [3, 4, 5, 6, 8, 10, 12]);
});

test('a gnome in the beam does not move, and is caught after about a second', () => {
  const s = S.createNight(0);
  while (!s.gnomes.length) S.step(s);
  const g = s.gnomes[0];
  for (let i = 0; i < 120; i++) S.step(s);           // let it walk in a bit
  const c = S.gnomeCentre(g);
  S.setBeam(s, c.x, c.y);
  const at = { x: g.x, y: g.y };
  let t = 0;
  while (g.state !== 'caught') { S.step(s); t += S.DT; assert.equal(g.x, at.x); assert.equal(g.y, at.y); }
  assert.ok(t > 0.9 && t < 1.1, `caught after ${t.toFixed(2)}s`);
  assert.ok(s.events.some(e => e.type === 'catch' && e.gnome === g));
});

test('gnomes keep moving in the dark, and the catch ring drains slowly', () => {
  const s = S.createNight(0);
  while (!s.gnomes.length) S.step(s);
  const g = s.gnomes[0], c = S.gnomeCentre(g);
  S.setBeam(s, c.x, c.y);
  for (let i = 0; i < 30; i++) S.step(s);             // half a catch
  const half = g.progress;
  S.setBeam(s, 100, 160);
  const before = { x: g.x, y: g.y };
  for (let i = 0; i < 60; i++) S.step(s);
  assert.notDeepEqual({ x: g.x, y: g.y }, before);
  assert.ok(g.progress > 0 && g.progress < half, 'ring drains but does not reset');
});

test('Gnorman takes longer to catch', () => {
  const s = S.createNight(6);
  while (!s.gnomes.length) S.step(s);
  const boss = s.gnomes.find(g => g.kind === 'boss');
  assert.ok(boss, 'boss comes first on night 7');
  const c = S.gnomeCentre(boss); S.setBeam(s, c.x, c.y);
  let t = 0;
  while (boss.state !== 'caught') { S.step(s); t += S.DT; }
  assert.ok(t > 2.4 && t < 2.6, `caught after ${t.toFixed(2)}s`);
});

// Leaves the torch in the far corner of the patio, away from everything.
function ignore(night, sec, opts = {}) {
  const s = S.createNight(night, opts), seen = [];
  S.setBeam(s, 0, 160);
  for (let i = 0; i < sec * 60 && !s.over; i++) { S.step(s); seen.push(...s.events); s.events.length = 0; }
  return { s, seen };
}

test('the garden starts with no stone gnomes', () => {
  assert.equal(S.stones(S.createNight(0)).length, 0);
});

test('a gnome left in the dark turns to stone and stays put', () => {
  const { s, seen } = ignore(1, 30);
  const first = seen.find(e => e.type === 'stone');
  assert.ok(first, 'someone turned to stone');
  const g = first.gnome, at = { x: g.x, y: g.y };
  assert.ok(g.dark >= NIGHTS[1].stone);
  for (let i = 0; i < 600; i++) S.step(s);
  assert.deepEqual({ x: g.x, y: g.y }, at);
  assert.ok(!S.active(s).includes(g));
});

test('the beam stops the stone clock, and a warning comes first', () => {
  const s = S.createNight(1);
  while (!s.gnomes.length) S.step(s);
  const g = s.gnomes[0], c = S.gnomeCentre(g);
  S.setBeam(s, c.x, c.y);
  const before = g.dark;
  for (let i = 0; i < 30; i++) S.step(s);
  assert.equal(g.dark, before, 'no stone time while lit');
  S.setBeam(s, 0, 160);
  const seen = [];
  while (g.state !== 'stone' && g.state !== 'caught') { S.step(s); seen.push(...s.events.map(e => ({ ...e, left: S.stoneLeft(s, g) }))); s.events.length = 0; }
  const hint = seen.find(e => e.type === 'hint' && e.gnome === g);
  assert.ok(hint && hint.left <= S.WARN && hint.left > S.WARN - 0.1, 'warned 5 seconds before');
});

test(`${MAX_STONES} stone gnomes and the gnomes take over`, () => {
  const { s, seen } = ignore(5, 300);
  assert.ok(s.over && s.lost);
  assert.equal(S.stones(s).length, MAX_STONES);
  assert.equal(seen.filter(e => e.type === 'lost').length, 1);
  assert.ok(!seen.some(e => e.type === 'done'));
});

test('stone gnomes carry over to the next night, and take up their hiding spots', () => {
  const night2 = ignore(1, 300).s;
  assert.ok(night2.over && !night2.lost);
  const kept = S.stoneList(night2);
  assert.equal(kept.length, 4);
  const s = S.createNight(2, { stones: kept, seed: 3 });
  S.setBeam(s, 0, 160);
  assert.equal(S.stones(s).length, 4);
  const stoneSpots = new Set(kept.map(t => t.spot).filter(Boolean));
  for (let i = 0; i < 60 * 60; i++) {
    S.step(s);
    for (const g of S.active(s)) if (g.state === 'pose') assert.ok(!stoneSpots.has(g.spot), `${g.name} shares ${g.spot} with a stone gnome`);
  }
  assert.ok(s.lost, 'four carried over plus two more is six');
});

test('saying once that a stone gnome is too late to catch', () => {
  const s = S.createNight(2, { stones: [{ n: 0, x: 30, y: 100 }] });
  const g = S.stones(s)[0], c = S.gnomeCentre(g);
  S.setBeam(s, c.x, c.y);
  const seen = [];
  for (let i = 0; i < 180; i++) { S.step(s); seen.push(...s.events); s.events.length = 0; }
  assert.equal(seen.filter(e => e.type === 'tooLate').length, 1);
  assert.equal(g.state, 'stone');
});

test('every gnome comes in from a different side from night 2', () => {
  const sides = new Set();
  for (let seed = 1; seed < 30; seed++) {
    const s = S.createNight(1, { seed });
    for (let i = 0; i < 60 * 60; i++) { if (i % 120 === 0) S.setBeam(s, s.rand() * 100, s.rand() * 160); S.step(s); for (const e of s.events) if (e.type === 'spawn') sides.add(e.gnome.entry); s.events.length = 0; }
  }
  for (const e of ['gate', 'hedgeL', 'hedgeR', 'houseL', 'houseR']) assert.ok(sides.has(e), `nobody came in at ${e}`);
});

for (let n = 0; n < NIGHTS.length; n++) {
  test(`night ${n + 1}: a quick player loses no gnomes; slower players lose some`, (t) => {
    const quick = [1, 2, 3].map(seed => play(n, { seed }));
    const ordinary = [1, 2, 3].map(seed => play(n, { seed, speed: 35, react: 1.5, notice: 5 }));
    const slow = play(n, { speed: 25, react: 3, notice: 8, seed: 9 }), easy = play(n, { speed: 25, react: 3, notice: 8, seed: 9, easy: true });
    t.diagnostic(`night ${n + 1}: quick ${quick.map(s => Math.round(s.t))}s, stones: quick ${quick.map(s => s.stoned.length)}, ordinary ${ordinary.map(s => s.stoned.length)}, slow ${slow.stoned.length}, slow on easy ${easy.stoned.length}`);
    for (const s of quick) {
      assert.ok(s.over && !s.lost && s.t < 210, `took ${s.t.toFixed(0)}s`);
      assert.ok(s.stoned.length <= 1, `quick player lost ${s.stoned.length}`);
    }
    assert.ok(easy.stoned.length <= slow.stoned.length, 'easy mode loses no more gnomes');
    if (n === 0) assert.equal(slow.stoned.length, 0, 'night 1 is gentle');
  });
}

test('gnomes fit in the garden and never stack on one spot', () => {
  for (let n = 0; n < NIGHTS.length; n++) {
    const s = S.createNight(n, { seed: 4 });
    S.setBeam(s, 0, 160);
    for (let i = 0; i < 60 * 120; i++) {
      S.step(s);
      for (const g of S.active(s)) assert.ok(g.x >= 0 && g.x <= 100 && g.y >= 0 && g.y <= 160);
      const posing = S.active(s).filter(g => g.state === 'pose').map(g => g.spot);
      assert.equal(new Set(posing).size, posing.length, `night ${n + 1} spots shared: ${posing}`);
    }
  }
});

test('saving: progress, stars and the gnome jail', () => {
  let save = S.cleanSave(null);
  assert.equal(S.nextNight(save), 0);
  save = S.finishNight(save, 0, ['Norman', 'Gordon', 'Pip'], 2);
  assert.equal(S.nextNight(save), 1);
  save = S.finishNight(save, 0, ['Norman'], 3);
  assert.equal(save.stars[0], 3);
  assert.deepEqual(save.jail, ['Norman', 'Gordon', 'Pip']);
  for (let n = 1; n < NIGHTS.length; n++) save = S.finishNight(save, n, [], 1);
  assert.ok(S.allDone(save));
  assert.equal(S.nextNight(save), NIGHTS.length - 1);
  assert.deepEqual(S.cleanSave({ best: 99, jail: ['Norman', 'Hacker'] }).jail, ['Norman']);
  save = S.finishNight(save, 1, [], 1, [{ n: 3, x: 10, y: 100 }]);
  assert.equal(S.cleanSave(JSON.parse(JSON.stringify(save))).stones.length, 1);
  assert.deepEqual(S.clearStones(save).stones, []);
  assert.deepEqual(S.cleanSave({ stones: [{ n: 'x' }, { n: 2, x: 1, y: 2 }] }).stones, [{ n: 2, x: 1, y: 2 }]);
  assert.equal(S.cleanSave({ best: 99 }).best, NIGHTS.length - 1);
});
