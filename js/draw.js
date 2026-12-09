// Drawing: the garden, the gnomes, the night and the torch beam.
import { WORLD } from './content.js';
import { drawBackground, PROPS } from './garden.js';
import { gnomeHeight, gnomeCentre, stoneLeft, WARN } from './sim.js';

const TAU = Math.PI * 2;
const NIGHT = 'rgba(6, 12, 44, 0.74)';
let bg, dark, view;

// Fit the 100 x 160 garden to the screen: full width on a phone, with extra sky and patio
// above and below on tall screens, or hedge at the sides on wide ones.
export function layout(W, H, dpr) {
  const k = Math.min(W / WORLD.w, H / WORLD.h);
  const ox = (W - WORLD.w * k) / 2, oy = (H - WORLD.h * k) / 2;
  view = { W, H, dpr, k, ox, oy, x0: -ox / k, x1: (W - ox) / k, y0: -oy / k, y1: (H - oy) / k };
  bg ??= document.createElement('canvas'); dark ??= document.createElement('canvas');
  for (const c of [bg, dark]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  const g = bg.getContext('2d');
  worldTransform(g);
  drawBackground(g, view);
  return view;
}

const worldTransform = g => g.setTransform(view.k * view.dpr, 0, 0, view.k * view.dpr, view.ox * view.dpr, view.oy * view.dpr);
export const toWorld = (px, py) => ({ x: (px - view.ox) / view.k, y: (py - view.oy) / view.k });
export const toScreen = (x, y) => ({ x: x * view.k + view.ox, y: y * view.k + view.oy });

// One gnome, standing with its feet at (x, y) and h tall. Also used for the jail pictures.
export function drawGnome(g, x, y, h, o = {}) {
  const { hat = '#e8352b', coat = '#2b6fd6', face = 1, t = 0, mode = 'walk', kind = 'normal', stone = false, still = stone } = o;
  const grey = c => stone ? '#9a9890' : c;
  const u = h / 14;
  g.save();
  g.translate(x, y);
  let bob = 0, lean = 0, armsUp = mode === 'frozen';
  if (mode === 'walk') { bob = -Math.abs(Math.sin(t * 9)) * 0.8 * u; lean = 0.12 * face; }
  if (mode === 'pose' && kind !== 'pretender' && !still) lean = Math.sin(t * 3) * 0.12;
  if (mode === 'frozen') bob = -0.6 * u;
  g.translate(0, bob);
  g.rotate(lean);
  g.scale(u, u);

  // Shadow, boots.
  if (!stone) { g.globalAlpha = 0.3; g.beginPath(); g.ellipse(0, 0.2, 4, 1.1, 0, 0, TAU); g.fillStyle = '#000'; g.fill(); g.globalAlpha = 1; }
  const step = mode === 'walk' ? Math.sin(t * 9) * 0.9 : 0;
  const boot = kind === 'runner' ? '#ffffff' : grey('#4a2e1a');
  g.fillStyle = boot;
  g.beginPath(); g.ellipse(-1.5 + step, -0.6, 1.7, 0.9, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(1.5 - step, -0.6, 1.7, 0.9, 0, 0, TAU); g.fill();
  if (kind === 'runner') { g.fillStyle = '#e8352b'; g.fillRect(-2.6 + step, -0.9, 2, 0.4); g.fillRect(0.6 - step, -0.9, 2, 0.4); }

  // Body.
  g.fillStyle = grey(coat);
  g.beginPath(); g.moveTo(-3.4, -1.2); g.lineTo(3.4, -1.2); g.lineTo(2.4, -7); g.lineTo(-2.4, -7); g.closePath(); g.fill();
  g.fillStyle = grey('#3a2412'); g.fillRect(-3, -3.6, 6, 0.9);
  g.fillStyle = grey('#e8c53a'); g.fillRect(-0.6, -3.7, 1.2, 1.1);

  // Arms: up in fright when frozen, a finger to the lips when sneaking, hands on hips when posing.
  g.strokeStyle = grey(coat); g.lineWidth = 1.4; g.lineCap = 'round';
  const hand = grey('#f2b48c');
  const arm = (sx, ex, ey) => { g.beginPath(); g.moveTo(sx, -6.2); g.lineTo(ex, ey); g.stroke(); g.fillStyle = hand; g.beginPath(); g.arc(ex, ey, 0.75, 0, TAU); g.fill(); };
  if (armsUp) { arm(-2.2, -4.4, -10.5); arm(2.2, 4.4, -10.5); }
  else if (mode === 'walk') { arm(-2.2, -3.6, -3.8); arm(2.2 * face, 0.6 * face, -8); }
  else { arm(-2.2, -3.8, -4); arm(2.2, 3.8, -4); }

  // Beard, face, nose, eyes.
  g.fillStyle = stone ? '#b8b6ae' : '#f6f6f2';
  g.beginPath(); g.moveTo(-2.4, -8.2); g.quadraticCurveTo(-2.6, -5, 0, -3.6); g.quadraticCurveTo(2.6, -5, 2.4, -8.2); g.closePath(); g.fill();
  g.fillStyle = grey('#f7c3a0'); g.beginPath(); g.arc(0, -8.4, 2, 0, TAU); g.fill();
  g.fillStyle = grey('#ec8a7a'); g.beginPath(); g.arc(0.3 * face, -7.9, 0.9, 0, TAU); g.fill();
  if (armsUp) {
    for (const ex of [-0.9, 0.9]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, -9, 0.65, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(ex, -9, 0.3, 0, TAU); g.fill(); }
    g.fillStyle = '#5a2a1a'; g.beginPath(); g.ellipse(0.3 * face, -6.9, 0.45, 0.55, 0, 0, TAU); g.fill();
  } else {
    g.fillStyle = stone ? '#555' : '#111';
    for (const ex of [-0.85, 0.85]) { g.beginPath(); g.arc(ex + 0.25 * face, -8.9, 0.32, 0, TAU); g.fill(); }
  }

  // Hat, with the tip flopping the way it's going. Gnorman gets a gold star.
  g.fillStyle = grey(hat);
  const tip = mode === 'walk' ? -1.6 * face : Math.sin(t * 2) * 0.6;
  g.beginPath(); g.moveTo(-2.6, -9.6); g.quadraticCurveTo(-1.4, -13, tip, -15.4); g.quadraticCurveTo(1.6, -12.5, 2.6, -9.6); g.closePath(); g.fill();
  g.fillStyle = stone ? '#8a8880' : 'rgba(0,0,0,0.18)'; g.fillRect(-2.6, -10, 5.2, 0.7);
  if (kind === 'boss') { star(g, 0, -12.2, 1.5, '#ffd700'); }
  if (kind === 'runner') { g.fillStyle = '#ffffff'; g.fillRect(-2.3, -10.4, 4.6, 0.8); }
  g.restore();
}

function star(g, x, y, r, fill) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  g.closePath(); g.fillStyle = fill; g.fill();
}

const gnomeMode = g => g.state === 'stone' ? 'pose' : g.lit ? 'frozen' : g.state;
// Gnomes up the tree (or climbing it) are drawn in front of it.
const sortY = g => g.inTree || g.path[0]?.climb ? 69 : g.y;

// state: a night from sim.js (or null on the title screen). fx: extra things main.js wants drawn.
export function render(c, s, fx) {
  const g = c.getContext('2d'), { W, H, dpr, k } = view;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(bg, 0, 0);
  worldTransform(g);
  const time = fx.time;

  // Props and gnomes, back to front.
  const items = PROPS.map(p => ({ y: p.y, p }));
  for (const gn of s?.gnomes ?? []) if (gn.state !== 'caught') items.push({ y: sortY(gn), gn });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) {
    if (it.p) it.p.draw(g);
    else {
      const gn = it.gn, o = { hat: gn.hat, coat: gn.coat, face: gn.face, t: time + gn.phase, mode: gnomeMode(gn), kind: gn.kind };
      if (gn.state === 'stone') { drawGnome(g, gn.x, gn.y, gnomeHeight(gn), { ...o, stone: true }); continue; }
      // In its last few seconds in the dark, a gnome shivers and fades to grey.
      const left = gn.lit ? WARN : stoneLeft(s, gn), grey = Math.max(0, Math.min(1, 1 - left / WARN));
      const x = gn.x + (grey ? Math.sin(time * 40) * 0.35 * grey : 0);
      drawGnome(g, x, gn.y, gnomeHeight(gn), o);
      if (grey) { g.save(); g.globalAlpha = grey * 0.85; drawGnome(g, x, gn.y, gnomeHeight(gn), { ...o, stone: true, still: false }); g.restore(); }
    }
  }

  // Night, with the torch beam cut out of it.
  const beam = fx.beam, b = toScreen(beam.x, beam.y), br = beam.r * k;
  const d = dark.getContext('2d');
  d.setTransform(dpr, 0, 0, dpr, 0, 0);
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, W, H);
  d.fillStyle = fx.night ?? NIGHT; d.fillRect(0, 0, W, H);
  if (fx.torch !== false) {
    d.globalCompositeOperation = 'destination-out';
    const cut = d.createRadialGradient(b.x, b.y, 0, b.x, b.y, br);
    cut.addColorStop(0, 'rgba(0,0,0,1)'); cut.addColorStop(0.75, 'rgba(0,0,0,0.95)'); cut.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = cut; d.beginPath(); d.arc(b.x, b.y, br, 0, TAU); d.fill();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(dark, 0, 0);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (fx.torch !== false) {
    g.globalCompositeOperation = 'overlay';
    const warm = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, br);
    warm.addColorStop(0, 'rgba(255,225,150,0.55)'); warm.addColorStop(1, 'rgba(255,225,150,0)');
    g.fillStyle = warm; g.beginPath(); g.arc(b.x, b.y, br, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(255,236,170,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, br * 0.97, 0, TAU); g.stroke();
  }

  if (!s) return;

  // On top of the dark: catch rings, hints and words.
  for (const gn of s.gnomes) {
    const ctr = toScreen(gnomeCentre(gn).x, gnomeCentre(gn).y), h = gnomeHeight(gn) * k;
    if (gn.state === 'caught') { caughtPop(g, gn, ctr, h); continue; }
    if (gn.progress > 0) {
      const R = h * 0.75;
      g.lineWidth = Math.max(6, h * 0.12); g.lineCap = 'round';
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(ctr.x, ctr.y, R, 0, TAU); g.stroke();
      g.strokeStyle = '#5cff6a'; g.beginPath(); g.arc(ctr.x, ctr.y, R, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, gn.progress)); g.stroke();
    }
  }
  if (s.hintGnome && s.hintGnome.state !== 'caught') {
    const gn = s.hintGnome, h = gnomeHeight(gn) * k, top = toScreen(gn.x, gn.y - gnomeHeight(gn) * 1.05);
    const pulse = 0.6 + 0.4 * Math.sin(time * 6);
    g.save(); g.globalAlpha = pulse; star(g, top.x, top.y, h * 0.35 + 6, '#fff3a0'); g.restore();
    if (s.hint >= 2) arrow(g, b, toScreen(gnomeCentre(gn).x, gnomeCentre(gn).y), br, time);
  }
  for (const p of fx.pops) {
    const a = Math.min(1, 2 - p.t * 1.2), sc = toScreen(p.x, p.y);
    if (a <= 0) continue;
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `800 ${p.size}px system-ui, sans-serif`; g.lineWidth = 6; g.strokeStyle = '#1a1030'; g.fillStyle = p.color;
    const y = sc.y - p.t * 40;
    g.strokeText(p.text, sc.x, y); g.fillText(p.text, sc.x, y);
    g.restore();
  }
  if (fx.hand) hand(g, fx.hand, time);
}

function caughtPop(g, gn, ctr, h) {
  const t = gn.caughtT;
  if (t > 1.2) return;
  // A sack drops over the gnome, bounces, and flies off to the shed.
  const fly = Math.max(0, t - 0.6) / 0.6, shed = toScreen(20, 44);
  const x = ctr.x + (shed.x - ctr.x) * fly * fly, y = ctr.y + (shed.y - ctr.y) * fly * fly - Math.sin(fly * Math.PI) * 60;
  const s = h * (1 - fly * 0.6) * (1 + 0.15 * Math.sin(t * 25) * (1 - fly));
  g.save(); g.translate(x, y);
  g.fillStyle = '#b8874a';
  g.beginPath(); g.moveTo(-s * 0.4, -s * 0.3); g.quadraticCurveTo(-s * 0.6, s * 0.5, 0, s * 0.5); g.quadraticCurveTo(s * 0.6, s * 0.5, s * 0.4, -s * 0.3); g.closePath(); g.fill();
  g.fillStyle = '#8a6030'; g.fillRect(-s * 0.3, -s * 0.36, s * 0.6, s * 0.1);
  g.fillStyle = gn.hat;
  g.beginPath(); g.moveTo(-s * 0.15, -s * 0.36); g.lineTo(0, -s * 0.75); g.lineTo(s * 0.15, -s * 0.36); g.closePath(); g.fill();
  g.restore();
}

function arrow(g, from, to, br, time) {
  const a = Math.atan2(to.y - from.y, to.x - from.x), dist = Math.hypot(to.x - from.x, to.y - from.y);
  if (dist < br) return;
  const start = br + 8 + Math.sin(time * 5) * 6, len = Math.min(70, dist - br - 10);
  if (len < 20) return;
  g.save(); g.translate(from.x, from.y); g.rotate(a);
  g.fillStyle = '#ffe14d'; g.strokeStyle = '#1a1030'; g.lineWidth = 4; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(start, -8); g.lineTo(start + len - 22, -8); g.lineTo(start + len - 22, -20); g.lineTo(start + len, 0);
  g.lineTo(start + len - 22, 20); g.lineTo(start + len - 22, 8); g.lineTo(start, 8); g.closePath(); g.stroke(); g.fill();
  g.restore();
}

// The animated hand on Night 1, sweeping side to side to show how to move the torch.
function hand(g, at, time) {
  const p = toScreen(at.x + Math.sin(time * 1.6) * 22, at.y);
  g.save(); g.font = '64px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top';
  g.fillText('👆', p.x, p.y);
  g.restore();
}

// ---------- Gnome Jail mug shots ----------
// A police mug shot, drawn in a 160 x 200 box: height chart behind, the gnome holding a board
// with its name on. Gnomes not caught yet are a dark shape holding "AT LARGE".
export function drawMugshot(g, { name, n, night, look, caught }) {
  const W = 160, H = 200;
  g.fillStyle = caught ? '#cdd5dc' : '#59616b'; g.fillRect(0, 0, W, H);
  // Height chart, in inches: gnomes are not tall.
  g.strokeStyle = caught ? '#7d8790' : '#454c55'; g.fillStyle = g.strokeStyle;
  g.font = '700 10px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (let i = 0, y = H - 20; y > 0; i++, y -= 18) {
    g.lineWidth = i % 2 ? 1 : 2;
    g.beginPath(); g.moveTo(0, y); g.lineTo(i % 2 ? 10 : W, y); g.stroke();
    if (i % 2 === 0) { g.fillText(`${i + 6}"`, 3, y - 7); g.textAlign = 'right'; g.fillText(`${i + 6}"`, W - 3, y - 7); g.textAlign = 'left'; }
  }

  // The gnome, with its face and beard above the board.
  const u = 10.4, feet = 161;
  if (caught) drawGnome(g, W / 2, feet, u * 14, { ...look, mode: 'pose', still: true });
  else {
    g.save(); g.globalAlpha = 0.85;
    drawGnome(g, W / 2, feet, u * 14, { stone: true, mode: 'pose' });
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#23272d'; g.fillRect(0, 0, W, H);
    g.restore();
  }

  // The board, held up with both hands.
  const bx = 8, by = 122, bw = W - 16, bh = 74;
  g.fillStyle = '#16181c'; g.fillRect(bx, by, bw, bh);
  g.strokeStyle = '#f1f1ea'; g.lineWidth = 1.5; g.strokeRect(bx + 3, by + 3, bw - 6, bh - 6);
  g.fillStyle = '#f1f1ea'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 9px system-ui, sans-serif';
  g.fillText('GNOME WATCH POLICE', W / 2, by + 11);
  const lines = caught ? fitName(g, name, bw - 14) : { size: 22, rows: ['AT LARGE'] };
  g.font = `900 ${lines.size}px system-ui, sans-serif`;
  const mid = by + 37, step = lines.size * 1.02;
  lines.rows.forEach((r, i) => g.fillText(r, W / 2, mid + (i - (lines.rows.length - 1) / 2) * step));
  g.font = '700 9px system-ui, sans-serif';
  g.fillText(caught ? `No. ${String(n + 1).padStart(4, '0')}   NIGHT ${night}` : 'IF SEEN, SHINE A TORCH', W / 2, by + bh - 9);
  // Its hands, gripping the top of the board.
  g.fillStyle = caught ? '#f2b48c' : '#2c3037';
  for (const hx of [-3.6, 3.6]) { g.beginPath(); g.ellipse(W / 2 + hx * u, by + 1, 6, 7, 0, 0, TAU); g.fill(); }
}

// The biggest font (up to 26 px) that fits the name on one line, or on two for long names.
function fitName(g, name, width) {
  const fits = (rows, size) => { g.font = `900 ${size}px system-ui, sans-serif`; return rows.every(r => g.measureText(r).width <= width); };
  const words = name.replace(',', '').split(' ');
  const splits = [[name]];
  for (let i = 1; i < words.length; i++) splits.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
  for (let size = 26; size >= 12; size--) {
    const ok = splits.filter(rows => (rows.length === 1 || size <= 20) && fits(rows, size));
    if (ok.length) return { size, rows: ok.sort((a, b) => Math.max(...a.map(r => r.length)) - Math.max(...b.map(r => r.length)))[0] };
  }
  return { size: 12, rows: [name] };
}
