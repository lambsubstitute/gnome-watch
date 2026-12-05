// The rules. No page code in here, so the tests can run it in Node.
import { WORLD, ENTRIES, SPOTS, STONE_GNOME, NAMES, NIGHTS, KINDS, HATS, COATS } from './content.js';

export const DT = 1 / 60;
export const HINT_TWINKLE = 20;   // seconds without progress before the nearest gnome giggles
export const HINT_ARROW = 40;     // seconds before an arrow points to it
const GNOME_H = 18;               // height of a gnome at the front of the garden
const EASY = { speed: 0.6, beam: 8 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Things further away (smaller y) are drawn smaller.
export const persp = y => 0.72 + 0.38 * clamp((y - 20) / 130, 0, 1);

export const firstName = night => NIGHTS.slice(0, night).reduce((n, d) => n + d.gnomes.length, 0);

export function createNight(night, { seed = 1, easy = false } = {}) {
  const def = NIGHTS[night], first = firstName(night);
  return {
    night, def, easy, t: 0, rand: rng(seed + night * 7919),
    beam: { x: WORLD.w / 2, y: 95, r: def.beam + (easy ? EASY.beam : 0) },
    queue: def.gnomes.map((kind, i) => ({ kind, name: NAMES[first + i], n: first + i })),
    gnomes: [], caught: [], spawnT: 1.5, lastEntry: null,
    idle: 0, hint: 0, hintGnome: null, stoneT: 0, stoneSaid: false,
    events: [], over: false,
  };
}

export function setBeam(s, x, y) {
  s.beam.x = clamp(x, 0, WORLD.w);
  s.beam.y = clamp(y, 0, WORLD.h);
}

export const gnomeHeight = g => GNOME_H * persp(g.y) * KINDS[g.kind].size;
// The middle of the gnome's body, which the beam has to reach.
export const gnomeCentre = g => ({ x: g.x, y: g.y - gnomeHeight(g) * 0.5 });
export const isLit = (s, g) => dist(s.beam, gnomeCentre(g)) <= s.beam.r + gnomeHeight(g) * 0.3;
export const active = s => s.gnomes.filter(g => g.state !== 'caught');

function spotFor(s, kind, avoid) {
  const taken = new Set(active(s).map(g => g.spot));
  const want = KINDS[kind].spot;
  const free = k => SPOTS.filter(p => p.kind === k && !taken.has(p.id) && p.id !== avoid);
  const pool = free(want).length ? free(want) : free('bed').length ? free('bed') : SPOTS.filter(p => p.kind === 'bed');
  return pool[Math.floor(s.rand() * pool.length)];
}

function pathTo(from, spot) {
  const path = [];
  if (from.inTree) path.push({ x: SPOTS.find(p => p.kind === 'tree').x, y: SPOTS.find(p => p.kind === 'tree').y });
  path.push({ x: spot.x, y: spot.y });
  if (spot.perch) path.push({ ...spot.perch, climb: true });
  return path;
}

function spawn(s, entryId) {
  const q = s.queue.shift(), e = ENTRIES[entryId], k = KINDS[q.kind];
  const g = {
    id: q.n, n: q.n, name: q.name, kind: q.kind, entry: entryId,
    x: e.x, y: e.y, state: 'walk', path: [], spot: null, progress: 0, lit: false,
    speed: s.def.speed * k.speed * (s.easy ? EASY.speed : 1), hold: k.hold,
    poseT: 0, poseFor: 0, caughtT: 0, sneaked: false, inTree: false, face: 1,
    hat: q.kind === 'boss' ? '#7b2ff7' : HATS[q.n % HATS.length], coat: COATS[(q.n * 5) % COATS.length], phase: s.rand() * 6,
  };
  const spot = spotFor(s, q.kind);
  g.spot = spot.id; g.path = pathTo(g, spot);
  s.gnomes.push(g);
  s.events.push({ type: 'spawn', gnome: g });
}

// Gnomes sneak in where she isn't looking: one of the two entries furthest from the beam.
function pickEntry(s) {
  const opts = s.def.entries.filter(e => e !== s.lastEntry || s.def.entries.length === 1)
    .sort((a, b) => dist(ENTRIES[b], s.beam) - dist(ENTRIES[a], s.beam)).slice(0, 2);
  return (s.lastEntry = opts[Math.floor(s.rand() * opts.length)]);
}

function moveGnome(s, g, dt) {
  if (g.state === 'walk') {
    const p = g.path[0], dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy);
    const v = g.speed * (p.climb ? 0.6 : 1) * dt;
    if (Math.abs(dx) > 0.05) g.face = Math.sign(dx);
    if (d <= v) {
      g.x = p.x; g.y = p.y; g.path.shift();
      if (p.climb) g.inTree = true;
      if (!g.path.length) {
        g.state = 'pose'; g.poseT = 0; g.sneaked = true;
        g.poseFor = (g.kind === 'hider' || g.kind === 'pretender' || g.inTree ? 18 : 10) + s.rand() * 4;
      }
    } else { g.x += dx / d * v; g.y += dy / d * v; }
  } else if (g.state === 'pose') {
    g.poseT += dt;
    if (g.poseT >= g.poseFor) {
      const spot = spotFor(s, g.kind, g.spot);
      g.path = pathTo(g, spot); g.spot = spot.id; g.inTree = false; g.state = 'walk';
    }
  }
}

export function step(s, dt = DT) {
  if (s.over) return;
  s.t += dt;

  // Bring in the next gnome (or pair) when there's room.
  const live = active(s).length;
  if (live < s.def.together) s.spawnT -= dt;   // the gap only counts while there's room for another
  if (s.queue.length && s.spawnT <= 0 && live < s.def.together) {
    if (s.def.pairs) {
      spawn(s, 'hedgeL');
      if (s.queue.length && live + 1 < s.def.together) spawn(s, 'hedgeR');
    } else spawn(s, pickEntry(s));
    s.spawnT = s.def.gap;
  }

  let anyLit = false;
  for (const g of s.gnomes) {
    if (g.state === 'caught') { g.caughtT += dt; continue; }
    const lit = isLit(s, g);
    if (lit && !g.lit) s.events.push({ type: 'freeze', gnome: g });
    g.lit = lit;
    if (lit) {
      anyLit = true;
      g.progress += dt / g.hold;
      if (g.progress >= 1) {
        g.state = 'caught'; g.caughtT = 0; g.lit = false;
        s.caught.push(g);
        s.events.push({ type: 'catch', gnome: g });
        s.idle = 0;
      }
    } else {
      g.progress = Math.max(0, g.progress - dt * 0.4 / g.hold);
      moveGnome(s, g, dt);
    }
  }

  // The real stone gnome: say so once if she keeps the light on it.
  if (dist(s.beam, { x: STONE_GNOME.x, y: STONE_GNOME.y - 5 }) < s.beam.r * 0.6) {
    s.stoneT += dt;
    if (s.stoneT >= 1 && !s.stoneSaid) { s.stoneSaid = true; s.events.push({ type: 'stone' }); }
  } else s.stoneT = 0;

  // Hints when she seems stuck.
  const left = active(s);
  if (anyLit || !left.length) s.idle = 0; else s.idle += dt;
  const level = s.idle >= HINT_ARROW ? 2 : s.idle >= HINT_TWINKLE ? 1 : 0;
  s.hintGnome = level ? left.reduce((a, b) => dist(gnomeCentre(a), s.beam) <= dist(gnomeCentre(b), s.beam) ? a : b) : null;
  if (level > s.hint) s.events.push({ type: 'hint', level, gnome: s.hintGnome });
  s.hint = level;

  if (!s.queue.length && !left.length) {
    s.over = true;
    s.events.push({ type: 'done' });
  }
}

// 3 stars if most gnomes were caught before they reached a hiding spot. Never fewer than 1.
export function stars(s) {
  const n = s.caught.length || 1, early = s.caught.filter(g => !g.sneaked).length;
  return early / n >= 0.6 ? 3 : early / n >= 0.25 ? 2 : 1;
}

// Saved progress. best is the highest night finished (-1 for none).
export const LAST = NIGHTS.length - 1;
export function cleanSave(d) {
  const o = d && typeof d === 'object' ? d : {};
  return {
    best: Number.isInteger(o.best) ? clamp(o.best, -1, LAST) : -1,
    stars: o.stars && typeof o.stars === 'object' ? o.stars : {},
    jail: Array.isArray(o.jail) ? o.jail.filter(n => NAMES.includes(n)) : [],
    easy: !!o.easy, sound: o.sound !== false,
  };
}
export function finishNight(save, night, names, starCount) {
  return {
    ...save,
    best: Math.max(save.best, night),
    stars: { ...save.stars, [night]: Math.max(save.stars[night] ?? 0, starCount) },
    jail: NAMES.filter(n => save.jail.includes(n) || names.includes(n)),
  };
}
export const nextNight = save => Math.min(save.best + 1, LAST);
export const allDone = save => save.best >= LAST;
