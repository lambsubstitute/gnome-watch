import test from 'node:test';
import assert from 'node:assert/strict';
import { NIGHTS, NAMES, STONE_GNOME } from '../js/content.js';
import * as S from '../js/sim.js';

// A test player moves the torch towards the nearest gnome at finger speed, like a careful person.
function play(night, { speed = 70, react = 0, easy = false, seed = 1, limit = 900 } = {}) {
  const s = S.createNight(night, { seed, easy });
  let wait = 0, target = null;
  while (!s.over && s.t < limit) {
    if ((wait -= S.DT) <= 0) {
      const left = S.active(s).filter(g => g.state !== 'caught');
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

test('the stone gnome is never caught but gets a comment', () => {
  const s = S.createNight(2);
  S.setBeam(s, STONE_GNOME.x, STONE_GNOME.y - 5);
  const seen = [];
  for (let i = 0; i < 120; i++) { S.step(s); seen.push(...s.events); s.events.length = 0; }
  assert.equal(seen.filter(e => e.type === 'stone').length, 1);
});

test('hints come after 20 and 40 seconds without progress', () => {
  const s = S.createNight(0);
  S.setBeam(s, 0, 160);                               // the far corner of the patio, away from everything
  const hints = [];
  for (let i = 0; i < 60 * 60 && !s.over; i++) {
    S.step(s);
    for (const e of s.events) if (e.type === 'hint') hints.push({ level: e.level, t: s.t });
    s.events.length = 0;
  }
  assert.deepEqual(hints.map(h => h.level), [1, 2]);
  assert.ok(hints[0].t > 20 && hints[0].t < 25 && hints[1].t > 40 && hints[1].t < 45);
});

for (let n = 0; n < NIGHTS.length; n++) {
  test(`night ${n + 1}: a careful player finishes in under 3.5 minutes; a slow one always finishes`, (t) => {
    const times = [1, 2, 3].map(seed => play(n, { seed }).t);
    const real = [1, 2, 3].map(seed => play(n, { seed, speed: 35, react: 1.5 }).t);
    t.diagnostic(`night ${n + 1}: quick ${times.map(Math.round)}s, ordinary ${real.map(Math.round)}s`);
    for (const x of times) assert.ok(x > 15 && x < 210, `took ${x.toFixed(0)}s`);
    const slow = play(n, { speed: 25, react: 3, seed: 9 });
    assert.ok(slow.over, 'a slow, hesitant player still catches them all');
    const easy = play(n, { speed: 25, react: 3, seed: 9, easy: true });
    assert.ok(easy.over && easy.t <= slow.t + 5, 'easy mode is no slower');
    assert.equal(play(n).caught.length, NIGHTS[n].gnomes.length);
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
  assert.equal(S.cleanSave({ best: 99 }).best, NIGHTS.length - 1);
});
