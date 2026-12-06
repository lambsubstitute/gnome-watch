// The rules. No page code in here, so the tests can run it in Node.
import { WORLD, ENTRIES, SPOTS, NAMES, NIGHTS, KINDS, HATS, COATS, MAX_STONES } from './content.js';

export const DT = 1 / 60;
export const WARN = 3;            // seconds before turning to stone that a gnome greys, giggles and gets an arrow
const GNOME_H = 18;               // height of a gnome at the front of the garden
const EASY = { speed: 0.6, beam: 8, stone: 1.5 };
const KIND_OF = NIGHTS.flatMap(d => d.gnomes);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function rng(seed) {
  let s = Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;   // stir, so seeds 1, 2, 3 start far apart
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Things further away (smaller y) are drawn smaller.
export const persp = y => 0.72 + 0.38 * clamp((y - 20) / 130, 0, 1);

export const firstName = night => NIGHTS.slice(0, night).reduce((n, d) => n + d.gnomes.length, 0);

// How gnome number n looks: the same every time it turns up, in the garden, as stone or in the jail.
export const look = n => ({
  kind: KIND_OF[n], hat: KIND_OF[n] === 'boss' ? '#7b2ff7' : HATS[n % HATS.length], coat: COATS[(n * 5) % COATS.length],
});

// stones: the stone gnomes already in the garden from earlier nights (as saved by stoneList).
export function createNight(night, { seed = 1, easy = false, stones = [] } = {}) {
  const def = NIGHTS[night], first = firstName(night);
  const s = {
    night, def, easy, t: 0, rand: rng(seed + night * 7919),
    beam: { x: WORLD.w / 2, y: 95, r: def.beam + (easy ? EASY.beam : 0) },
    queue: def.gnomes.map((kind, i) => ({ kind, name: NAMES[first + i], n: first + i })),
    gnomes: [], caught: [], stoned: [], spawnT: 0.8, lastEntry: null,
    hint: 0, hintGnome: null, onStoneT: 0, tooLateSaid: false,
    events: [], over: false, lost: false,
  };
  for (const st of stones) {
    s.gnomes.push({
      ...look(st.n), id: st.n, n: st.n, name: NAMES[st.n], x: st.x, y: st.y, spot: st.spot ?? null, inTree: !!st.inTree,
      face: st.face === -1 ? -1 : 1, state: 'stone', path: [], progress: 0, lit: false, dark: 0, phase: 0, caughtT: 0,
    });
  }
  return s;
}

export const stones = s => s.gnomes.filter(g => g.state === 'stone');
// What to save so the stone gnomes are still there next night.
export const stoneList = s => stones(s).map(g => ({ n: g.n, x: +g.x.toFixed(2), y: +g.y.toFixed(2), spot: g.spot, inTree: g.inTree, face: g.face }));
// Seconds left before a gnome turns to stone.
export const stoneLeft = (s, g) => g.stoneFor - g.dark;

export function setBeam(s, x, y) {
  s.beam.x = clamp(x, 0, WORLD.w);
  s.beam.y = clamp(y, 0, WORLD.h);
}

export const gnomeHeight = g => GNOME_H * persp(g.y) * KINDS[g.kind].size;
// The middle of the gnome's body, which the beam has to reach.
export const gnomeCentre = g => ({ x: g.x, y: g.y - gnomeHeight(g) * 0.5 });
export const isLit = (s, g) => dist(s.beam, gnomeCentre(g)) <= s.beam.r + gnomeHeight(g) * 0.3;
export const active = s => s.gnomes.filter(g => g.state === 'walk' || g.state === 'pose');

function spotFor(s, kind, avoid) {
  const taken = new Set(s.gnomes.filter(g => g.state !== 'caught').map(g => g.spot));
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
    ...look(q.n), id: q.n, n: q.n, name: q.name, entry: entryId,
    x: e.x, y: e.y, state: 'walk', path: [], spot: null, progress: 0, lit: false,
    speed: s.def.speed * k.speed * (s.easy ? EASY.speed : 1), hold: k.hold,
    dark: 0, stoneFor: s.def.stone * (s.easy ? EASY.stone : 1) * (q.kind === 'boss' ? 1.5 : 1),
    poseT: 0, poseFor: 0, caughtT: 0, sneaked: false, inTree: false, face: 1, phase: s.rand() * 6,
  };
  const spot = spotFor(s, q.kind);
  g.spot = spot.id; g.path = pathTo(g, spot);
  s.gnomes.push(g);
  s.events.push({ type: 'spawn', gnome: g });
}

// Gnomes sneak in where the player isn't looking: one of the three entries furthest from the beam.
function pickEntry(s) {
  const opts = s.def.entries.filter(e => e !== s.lastEntry || s.def.entries.length === 1)
    .sort((a, b) => dist(ENTRIES[b], s.beam) - dist(ENTRIES[a], s.beam)).slice(0, 3);
  return (s.lastEntry = opts[Math.floor(s.rand() * opts.length)]);
}
// The entry furthest from another one, for the second gnome of a pair.
const opposite = (s, id) => s.def.entries.reduce((a, b) => dist(ENTRIES[b], ENTRIES[id]) > dist(ENTRIES[a], ENTRIES[id]) ? b : a);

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
    const at = pickEntry(s);
    spawn(s, at);
    if (s.def.pairs && s.queue.length && live + 1 < s.def.together) spawn(s, opposite(s, at));
    s.spawnT = s.def.gap;
  }

  for (const g of s.gnomes) {
    if (g.state === 'caught') { g.caughtT += dt; continue; }
    if (g.state === 'stone') continue;
    const lit = isLit(s, g);
    if (lit && !g.lit) s.events.push({ type: 'freeze', gnome: g });
    g.lit = lit;
    if (lit) {
      g.progress += dt / g.hold;
      if (g.progress >= 1) {
        g.state = 'caught'; g.caughtT = 0; g.lit = false;
        s.caught.push(g);
        s.events.push({ type: 'catch', gnome: g });
      }
    } else {
      // Left in the dark too long, it turns to stone where it stands and stays there.
      g.progress = Math.max(0, g.progress - dt * 0.4 / g.hold);
      g.dark += dt;
      if (g.dark >= g.stoneFor) {
        g.state = 'stone'; g.path = []; g.progress = 0;
        if (g.spot && !g.inTree && dist(g, SPOTS.find(p => p.id === g.spot)) > 1) g.spot = null;   // stopped on the way: the spot stays free
        s.stoned.push(g);
        s.events.push({ type: 'stone', gnome: g });
        continue;
      }
      moveGnome(s, g, dt);
    }
  }

  // Shining the torch on a stone gnome: say once that it's too late for that one.
  if (stones(s).some(g => isLit(s, g))) {
    s.onStoneT += dt;
    if (s.onStoneT >= 1 && !s.tooLateSaid) { s.tooLateSaid = true; s.events.push({ type: 'tooLate' }); }
  } else s.onStoneT = 0;

  // The gnome closest to turning to stone greys, giggles and gets an arrow.
  const left = active(s), unlit = left.filter(g => !g.lit && stoneLeft(s, g) <= WARN);
  const warn = unlit.length ? unlit.reduce((a, b) => stoneLeft(s, a) <= stoneLeft(s, b) ? a : b) : null;
  if (warn && warn !== s.hintGnome) s.events.push({ type: 'hint', level: 2, gnome: warn });
  s.hintGnome = warn; s.hint = warn ? 2 : 0;

  if (stones(s).length >= MAX_STONES) {
    s.over = true; s.lost = true;
    s.events.push({ type: 'lost' });
  } else if (!s.queue.length && !left.length) {
    s.over = true;
    s.events.push({ type: 'done' });
  }
}

// 3 stars for a night with no new stone gnomes, 2 for one or two. Never fewer than 1.
export function stars(s) {
  const n = s.stoned.length;
  return n === 0 ? 3 : n <= 2 ? 2 : 1;
}

// Saved progress. best is the highest night finished (-1 for none).
export const LAST = NIGHTS.length - 1;
export function cleanSave(d) {
  const o = d && typeof d === 'object' ? d : {};
  return {
    best: Number.isInteger(o.best) ? clamp(o.best, -1, LAST) : -1,
    stars: o.stars && typeof o.stars === 'object' ? o.stars : {},
    jail: Array.isArray(o.jail) ? o.jail.filter(n => NAMES.includes(n)) : [],
    stones: Array.isArray(o.stones) ? o.stones.filter(t => t && Number.isInteger(t.n) && t.n >= 0 && t.n < NAMES.length
      && Number.isFinite(t.x) && Number.isFinite(t.y)).slice(0, MAX_STONES - 1) : [],
    easy: !!o.easy, sound: o.sound !== false,
  };
}
// stones: the stone gnomes left in the garden at dawn (stoneList), carried into the next night.
export function finishNight(save, night, names, starCount, stones = save.stones) {
  return {
    ...save, stones,
    best: Math.max(save.best, night),
    stars: { ...save.stars, [night]: Math.max(save.stars[night] ?? 0, starCount) },
    jail: NAMES.filter(n => save.jail.includes(n) || names.includes(n)),
  };
}
// The gnomes took over: the garden is cleared for another go.
export const clearStones = save => ({ ...save, stones: [] });
export const nextNight = save => Math.min(save.best + 1, LAST);
export const allDone = save => save.best >= LAST;
