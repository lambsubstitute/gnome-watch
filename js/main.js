import { TITLE, MADE_FOR, ENDING, NIGHTS, NAMES, KINDS, HATS, COATS, DAWN_LINES } from './content.js';
import * as S from './sim.js';
import { layout, render, toWorld, drawGnome } from './draw.js';

const $ = id => document.getElementById(id), canvas = $('c'), KEY = 'gnomeWatch.v1';
let save; try { save = S.cleanSave(JSON.parse(localStorage.getItem(KEY))); } catch { save = S.cleanSave(); }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode: play on without saving */ } };

let mode = 'title', night = null, acc = 0, last = 0, time = 0, dawnT = 0, tipT = 0, tutorial = null, wakeLock = null;
const attract = { x: 50, y: 95, r: 24 };
const pops = [];
const FINGER_LIFT = 70;   // screen pixels: the beam sits above a fingertip so the finger doesn't hide the gnome

// ---------- Sound: all made on the fly, and the game works without it ----------
let ac, cricketT = 1, owlT = 12;
function audio() {
  if (!save.sound) return null;
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; }
}
function tone(f0, f1, dur, { vol = 0.1, type = 'sine', at = 0, wobble = 0 } = {}) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), v = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  if (wobble) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 18; lg.gain.value = wobble; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur); }
  v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(v).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
const SFX = {
  boing: () => { tone(160, 560, 0.18, { vol: 0.22, wobble: 30 }); tone(560, 240, 0.25, { vol: 0.18, at: 0.18, wobble: 30 }); },
  eek: () => tone(1100, 1500, 0.09, { vol: 0.05, type: 'triangle' }),
  giggle: () => [950, 1150, 1000, 1250].forEach((f, i) => tone(f, f * 1.1, 0.07, { vol: 0.07, type: 'triangle', at: i * 0.09 })),
  chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.6, { vol: 0.1, at: i * 0.15 })),
  bonk: () => tone(220, 140, 0.2, { vol: 0.12, type: 'triangle' }),
  cricket: () => [0, 0.06, 0.12].forEach(at => tone(4300, 4200, 0.04, { vol: 0.012, at })),
  owl: () => { tone(400, 360, 0.35, { vol: 0.05 }); tone(380, 330, 0.6, { vol: 0.05, at: 0.5 }); },
};
const buzz = ms => { try { navigator.vibrate?.(ms); } catch { /* not on this phone */ } };

// ---------- Screen size ----------
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  layout(W, H, dpr);
}
addEventListener('resize', resize);
resize();

// ---------- Torch control: the beam follows the finger, and stays put when it lifts ----------
let pointerMoved = 0;
function aim(e) {
  if (mode !== 'play' || !night) return;
  const lift = e.pointerType === 'mouse' ? 0 : FINGER_LIFT;
  const p = toWorld(e.clientX, e.clientY - lift);
  pointerMoved += Math.hypot(p.x - night.beam.x, p.y - night.beam.y);
  S.setBeam(night, p.x, p.y);
  if (tutorial) tutorial.touched = true;
}
canvas.addEventListener('pointerdown', e => { audio(); try { canvas.setPointerCapture(e.pointerId); } catch { /* not needed */ } aim(e); });
canvas.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') aim(e); });
document.addEventListener('touchmove', e => { if (e.target === canvas) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- Screens ----------
function show(html, handlers = {}) {
  $('screen').innerHTML = `<div class="card">${html}</div>`;
  $('screen').hidden = false; $('screen').scrollTop = 0;
  $('hud').hidden = $('tip').hidden = true;
  for (const [id, fn] of Object.entries(handlers)) if ($(id)) $(id).onclick = () => { audio(); fn(); };
  $('screen').querySelector('button')?.focus({ preventScroll: true });
}
const hide = () => { $('screen').hidden = true; };
const say = t => { $('msg').textContent = t; };
const starRow = n => `<div class="stars" aria-label="${n} stars">${[1, 2, 3].map(i => i <= n ? '★' : '<span class="off">★</span>').join('')}</div>`;

function title() {
  mode = 'title'; night = null; releaseWake();
  const next = S.nextNight(save), done = S.allDone(save);
  const moons = NIGHTS.map((_, i) => {
    const open = i <= save.best + 1, st = save.stars[i];
    return `<button class="moon ${st ? 'done' : ''}" id="m${i}" ${open ? '' : 'disabled'} aria-label="Night ${i + 1}">
      <span>${st ? '🌕' : open ? '🌔' : '🌑'}</span>${i + 1}</button>`;
  }).join('');
  show(`<h1 id="logo">${TITLE}</h1><p class="made">${MADE_FOR}</p>
    <p>Gnomes are sneaking into your garden at night. Catch them with your torch!</p>
    <button class="btn" id="go">${done ? 'Play again from Night 1' : save.best < 0 ? 'Start' : `Play Night ${next + 1}`}</button>
    ${save.best >= 0 ? `<div class="moons">${moons}</div>` : ''}
    ${save.jail.length ? `<button class="btn alt" id="jail">Gnome Jail (${save.jail.length} caught)</button>` : ''}
    ${done ? '<button class="btn alt" id="end">Your Christmas message</button>' : ''}
    <button class="btn alt" id="snd">Sound: ${save.sound ? 'on' : 'off'}</button>`,
    {
      go: () => intro(done ? 0 : next),
      snd: () => { save.sound = !save.sound; store(); title(); },
      ...(save.jail.length ? { jail } : {}),
      ...(done ? { end: ending } : {}),
      ...Object.fromEntries(NIGHTS.map((_, i) => [`m${i}`, () => intro(i)])),
    });
  // The family's secret: hold the title for 2 seconds for the easy setting.
  const logo = $('logo'); let press;
  logo.onpointerdown = () => { press = setTimeout(family, 2000); };
  logo.onpointerup = logo.onpointerleave = logo.onpointercancel = () => clearTimeout(press);
}

function family() {
  show(`<h2>Family settings</h2>
    <p>Easy mode gives a wider torch beam and slower gnomes.</p>
    <button class="btn" id="easy">Easy mode: ${save.easy ? 'ON' : 'OFF'}</button>
    <button class="btn alt" id="back">Done</button>`,
    { easy: () => { save.easy = !save.easy; store(); family(); }, back: title });
}

function intro(i) {
  mode = 'intro';
  show(`<h2>Night ${i + 1}</h2><p>${NIGHTS[i].intro}</p>
    <button class="btn" id="go">Start</button><button class="btn alt" id="back">Back</button>`,
    { go: () => start(i), back: title });
}

function start(i) {
  night = S.createNight(i, { seed: Date.now() % 100000, easy: save.easy });
  tutorial = i === 0 ? { touched: false, stage: 0 } : null;
  pointerMoved = 0; pops.length = 0; acc = 0; dawnT = 0;
  mode = 'play'; hide(); $('hud').hidden = false;
  tip(i === 0 ? 'Move your finger to shine the torch' : '', i === 0 ? 999 : 0);
  tally(); holdWake();
  history.pushState({ playing: true }, '');
}

function tally() {
  if (!night) return;
  $('tally').innerHTML = `<small>Night ${night.night + 1}</small>Caught ${night.caught.length} of ${night.def.gnomes.length}`;
}
function tip(text, sec = 2.5) {
  $('tip').textContent = text; $('tip').hidden = !text; tipT = sec;
  if (text) say(text);
}

function pause() {
  if (mode !== 'play') return;
  mode = 'paused'; releaseWake();
  show(`<h2>Paused</h2><p>The gnomes are waiting too.</p>
    <button class="btn" id="go">Carry on</button><button class="btn alt" id="home">Back to the start</button>`,
    { go: resume, home: title });
}
function resume() { mode = 'play'; hide(); $('hud').hidden = false; tally(); last = 0; holdWake(); if ($('tip').textContent && tipT > 0) $('tip').hidden = false; }
$('pause').onclick = pause;
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('pagehide', pause);
// Android's back button pauses the night instead of leaving the game.
addEventListener('popstate', () => { if (mode === 'play') { pause(); history.pushState({ playing: true }, ''); } });

async function holdWake() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* fine without it */ } }
function releaseWake() { try { wakeLock?.release(); } catch { /* already gone */ } wakeLock = null; }

function dawn() {
  const n = night.night, st = S.stars(night), names = night.caught.map(g => g.name);
  save = S.finishNight(save, n, names, st); store();
  SFX.chime();
  const lastNight = n === NIGHTS.length - 1;
  show(`<h2>Dawn! Night ${n + 1} done</h2>${starRow(st)}
    <p>${DAWN_LINES[n % DAWN_LINES.length]}</p>
    <p class="names">You caught ${names.join(', ')}.</p>
    <button class="btn" id="go">${lastNight ? 'Open your Christmas message' : `Play Night ${n + 2}`}</button>
    <button class="btn alt" id="home">Back to the start</button>`,
    { go: lastNight ? ending : () => intro(n + 1), home: title });
  mode = 'done'; releaseWake();
}

function ending() {
  mode = 'ending'; night = null;
  show(`<h1 style="font-size:44px">${ENDING.heading}</h1>
    ${ENDING.lines.map(l => `<p>${l}</p>`).join('')}
    <p style="color:#ffe14d;font-weight:800">${ENDING.sign}</p>
    <button class="btn" id="again">Play again</button><button class="btn alt" id="home">Back to the start</button>`,
    { again: () => intro(0), home: title });
  SFX.chime();
}

function jail() {
  const cells = NAMES.map((name, n) => {
    const caught = save.jail.includes(name);
    return `<div class="cell ${caught ? '' : 'no'}"><canvas data-n="${n}" data-c="${caught ? 1 : 0}" width="144" height="180"></canvas>${caught ? name : '?'}</div>`;
  }).join('');
  show(`<h2>Gnome Jail</h2><p>${save.jail.length} of ${NAMES.length} gnomes locked in the shed.</p>
    <button class="btn alt" id="back">Back</button><div class="jail">${cells}</div>
    <button class="btn alt" id="back2">Back</button>`, { back: title, back2: title });
  const kinds = NIGHTS.flatMap(d => d.gnomes);
  for (const c of $('screen').querySelectorAll('.cell canvas')) {
    const n = +c.dataset.n, g = c.getContext('2d'), kind = kinds[n];
    g.scale(c.width / 72, c.height / 90);
    if (c.dataset.c === '1') drawGnome(g, 36, 86, 72 / KINDS[kind].size * (kind === 'boss' ? 1.1 : 1), { hat: kind === 'boss' ? '#7b2ff7' : HATS[n % HATS.length], coat: COATS[(n * 5) % COATS.length], mode: 'pose', kind });
    else drawGnome(g, 36, 86, 72, { stone: true, mode: 'pose' });
  }
}

// ---------- What happens each frame ----------
function handleEvents() {
  for (const e of night.events) {
    if (e.type === 'catch') {
      const c = S.gnomeCentre(e.gnome);
      pops.push({ text: 'Boing!', x: c.x, y: c.y - 6, t: 0, size: 40, color: '#ffe14d' });
      SFX.boing(); buzz(80);
      tip(`You caught ${e.gnome.name}!`, 2.5);
      tally();
      if (tutorial) tutorial.stage = 2;
    } else if (e.type === 'freeze') {
      SFX.eek();
      if (tutorial && tutorial.stage === 0) { tutorial.stage = 1; tip('Keep the light on him!', 999); }
    } else if (e.type === 'hint') {
      SFX.giggle();
      if (e.level === 2) tip('Follow the yellow arrow', 3);
    } else if (e.type === 'stone') {
      SFX.bonk(); tip("That one's a real stone gnome!", 2.5);
    } else if (e.type === 'done') {
      dawnT = 0.001;
    }
  }
  night.events.length = 0;
}

function update(dt) {
  time += dt;
  for (const p of pops) p.t += dt;
  while (pops.length && pops[0].t > 2) pops.shift();
  if (tipT > 0 && (tipT -= dt) <= 0) $('tip').hidden = true;

  if (mode === 'play' && night) {
    // Night 1 starts with a demonstration: the torch follows the sweeping hand until she touches.
    if (tutorial && !tutorial.touched && !night.gnomes.some(g => g.lit)) S.setBeam(night, 50 + Math.sin(time * 1.6) * 22, 100);
    acc += dt;
    while (acc >= S.DT) { S.step(night); acc -= S.DT; }
    handleEvents();
    if (tutorial?.stage === 1 && !night.gnomes.some(g => g.lit) && tipT > 10) tip('Shine the torch on the gnome', 999);
    if (tutorial?.stage === 1 && night.gnomes.some(g => g.lit) && $('tip').textContent !== 'Keep the light on him!') tip('Keep the light on him!', 999);
    if (dawnT > 0 && (dawnT += dt) > 1.6) dawn();
    if (!tutorial || tutorial.touched || tutorial.stage) cricketT -= dt;
  } else {
    cricketT -= dt;
    // The torch drifts about on the title screen.
    attract.x = 50 + Math.sin(time * 0.5) * 30; attract.y = 95 + Math.sin(time * 0.37) * 40;
  }
  if (cricketT <= 0 && (mode === 'play' || mode === 'title')) { if (ac) SFX.cricket(); cricketT = 1 + Math.random() * 2; }
  if ((owlT -= dt) <= 0) { if (ac && mode === 'play') SFX.owl(); owlT = 15 + Math.random() * 15; }
}

function frame(now) {
  const dt = Math.min(0.1, last ? (now - last) / 1000 : 0); last = now;
  if (mode !== 'paused') update(dt);
  draw();
  requestAnimationFrame(frame);
}
function draw() {
  const s = mode === 'play' || mode === 'paused' || mode === 'done' ? night : null;
  const showHand = tutorial && mode === 'play' && !tutorial.touched && !night.gnomes.some(g => g.lit) ? { x: 50, y: 100 + 4 } : null;
  render(canvas, s, {
    time, pops,
    beam: s ? night.beam : attract,
    night: mode === 'done' ? 'rgba(255,170,120,0.18)' : undefined,
    torch: mode !== 'done',
    hand: showHand,
  });
}

// For trying things out in the console.
window.__gnome = {
  unlock: () => { save.best = S.LAST; store(); title(); },
  reset: () => { localStorage.removeItem(KEY); location.reload(); },
  get night() { return night; },
  // Run the game forward without the screen refreshing (tests, or a hidden tab).
  tick: (sec = 1) => { for (let i = 0; i < sec * 60; i++) if (mode !== 'paused') update(1 / 60); draw(); },
};

title();
requestAnimationFrame(frame);
