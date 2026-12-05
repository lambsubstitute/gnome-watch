// Ron's garden, drawn in world units (100 wide, 160 deep; see content.js).
// This is a generic garden for now. To swap in her real one, redraw it here and move the
// spots in content.js to match. Nothing in the rules depends on how it looks.
//
// drawBackground() paints everything that never covers a gnome. It is drawn once per resize.
// PROPS are things a gnome can walk behind; they are drawn each frame, sorted by their base y.
// Colours are daytime colours: the night darkness goes on top, and the torch shows them.

import { STONE_GNOME } from './content.js';

const TAU = Math.PI * 2;
const ell = (g, x, y, rx, ry, fill) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = fill; g.fill(); };
const circ = (g, x, y, r, fill) => ell(g, x, y, r, r, fill);
const rect = (g, x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); };
const poly = (g, pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); };

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// The flowers in a bed: blobs of colour on green.
function flowerBed(g, x0, y0, x1, y1, seed) {
  const r = rng(seed);
  g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 3); g.fillStyle = '#6b4a2b'; g.fill();
  for (let i = 0; i < (x1 - x0) * 1.4; i++) circ(g, x0 + 1 + r() * (x1 - x0 - 2), y0 + 1 + r() * (y1 - y0 - 2), 1.6 + r() * 1.4, r() < 0.5 ? '#2f7a32' : '#3d9440');
  const colours = ['#ff4d6d', '#ffd23f', '#ffffff', '#c86bfa', '#ff8c42', '#ff9ec7'];
  for (let i = 0; i < (x1 - x0) * 0.9; i++) {
    const x = x0 + 1.5 + r() * (x1 - x0 - 3), y = y0 + 1 + r() * (y1 - y0 - 2), c = colours[Math.floor(r() * colours.length)];
    for (let p = 0; p < 5; p++) circ(g, x + Math.cos(p * 1.26) * 0.7, y + Math.sin(p * 1.26) * 0.7, 0.6, c);
    circ(g, x, y, 0.4, '#ffdd55');
  }
}

export function drawBackground(g, view) {
  const { x0, x1, y0, y1 } = view, r = rng(7);

  // Sky, stars, moon and the neighbours' roofs.
  const sky = g.createLinearGradient(0, y0, 0, 27);
  sky.addColorStop(0, '#0b1640'); sky.addColorStop(1, '#2b4a8a');
  rect(g, x0, y0, x1 - x0, 27 - y0, sky);
  for (let i = 0; i < 70; i++) circ(g, x0 + r() * (x1 - x0), y0 + r() * (16 - y0), 0.15 + r() * 0.35, '#fff');
  circ(g, 18, Math.max(y0 + 8, 2), 6.5, '#fff6d5');
  circ(g, 16, Math.max(y0 + 8, 2) - 1.4, 1.2, '#e8ddb5'); circ(g, 20, Math.max(y0 + 8, 2) + 1.8, 0.9, '#e8ddb5');
  poly(g, [[56, 16], [62, 6], [92, 6], [98, 16]], '#3a2a4a');
  rect(g, 86, 1.5, 3, 5, '#3a2a4a');
  rect(g, 66, 9, 4, 3.5, '#ffe28a'); rect(g, 76, 9, 4, 3.5, '#2c3060');
  for (const [x, rr] of [[2, 7], [10, 9], [36, 6], [44, 8], [104, 8], [-6, 8]]) circ(g, x, 15, rr, '#1d3b2a');

  // The back fence and the gate (left a little open).
  rect(g, x0, 14, x1 - x0, 13, '#a0703f');
  for (let x = Math.floor(x0 / 6) * 6; x < x1; x += 6) { rect(g, x, 14, 0.5, 13, '#7a5230'); rect(g, x - 0.6, 13, 1.6, 14, '#8a5f36'); }
  rect(g, x0, 17, x1 - x0, 0.8, '#7a5230'); rect(g, x0, 23, x1 - x0, 0.8, '#7a5230');
  rect(g, 43.5, 14, 13, 13, '#1a2a1a');
  poly(g, [[44, 13.5], [51, 15], [51, 27], [44, 27.2]], '#c98d4f');
  rect(g, 44.5, 17, 6, 0.8, '#8a5f36'); rect(g, 44.5, 23, 6, 0.8, '#8a5f36');

  // Lawn, with mowing stripes.
  rect(g, x0, 27, x1 - x0, y1 - 27, '#4f9a3c');
  for (let i = -12; i < 12; i += 2) poly(g, [[50 + i * 5, 27], [50 + (i + 1) * 5, 27], [50 + (i + 1) * 12, 140], [50 + i * 12, 140]], '#5aa846');

  // A path from the gate to the patio.
  poly(g, [[46, 27], [54, 27], [57, 140], [43, 140]], '#c9b48a');
  for (let y = 30; y < 140; y += 7) { const w = 4 + (y - 27) * 0.03; ell(g, 50, y, w, 1.6, '#b39c70'); }

  // Back border, vegetable patch.
  flowerBed(g, 24, 27.5, 43, 33, 11);
  rect(g, 68, 29, 22, 9, '#6b4a2b');
  for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) circ(g, 69.5 + i * 3.1, 31 + row * 2.8, 1.1, row === 1 ? '#e07a2a' : '#5fbf4a');

  // Pond with stones, a lily pad and the moon in it.
  ell(g, 50, 101, 17, 7.5, '#9a9a9a');
  ell(g, 50, 101, 15, 6, '#1f5f8a');
  ell(g, 45, 100, 4, 1.4, '#3a86b8');
  ell(g, 56, 102, 2.6, 1.1, '#3f9a3a'); circ(g, 57.5, 101.6, 0.7, '#ff8ab0');
  for (let a = 0; a < TAU; a += TAU / 16) ell(g, 50 + Math.cos(a) * 16, 101 + Math.sin(a) * 6.8, 1.6, 1, a % 0.8 < 0.4 ? '#b0b0b0' : '#888');

  // Front flower beds.
  flowerBed(g, 1, 122, 37, 137, 21);
  flowerBed(g, 63, 122, 99, 137, 31);

  // Side hedges.
  const hedge = (side) => {
    const x = side < 0 ? x0 : x1, edge = (y) => side < 0 ? 6 + (y - 27) * 0.05 : 94 - (y - 27) * 0.05;
    const pts = [[x, 27]]; for (let y = 27; y <= 140; y += 4) pts.push([edge(y) + Math.sin(y) * 0.8, y]); pts.push([x, 140]);
    poly(g, pts, '#24612b');
    for (let y = 30; y < 140; y += 3) circ(g, edge(y) - side * 1.5, y, 2.2, '#2e7434');
  };
  hedge(-1); hedge(1);

  // Patio at the back door.
  rect(g, x0, 140, x1 - x0, y1 - 140, '#b8b0a2');
  for (let y = 140; y < y1; y += 7) rect(g, x0, y, x1 - x0, 0.4, '#8c8577');
  for (let y = 140, row = 0; y < y1; y += 7, row++) for (let x = (row % 2) * 6 - 12; x < x1; x += 12) rect(g, x, y, 0.4, 7, '#8c8577');
}

function shed(g) {
  poly(g, [[7, 36], [20, 30], [33, 36]], '#40312a');
  rect(g, 9, 35, 22, 17, '#8b5a2b');
  for (let x = 9; x < 31; x += 2.2) rect(g, x, 35, 0.3, 17, '#6e4520');
  poly(g, [[6.5, 36.6], [20, 29.4], [33.5, 36.6], [33.5, 37.6], [20, 30.4], [6.5, 37.6]], '#2a201c');
  rect(g, 12, 39.5, 6, 12.5, '#6e4520'); circ(g, 17, 46, 0.5, '#d4b04a');
  rect(g, 21, 39, 7, 5, '#ffe9a8'); rect(g, 24.3, 39, 0.4, 5, '#6e4520'); rect(g, 21, 41.3, 7, 0.4, '#6e4520');
  // The sign on the door.
  rect(g, 10.2, 36.8, 9.6, 2.8, '#f4ead0');
  g.fillStyle = '#7a1f1f'; g.font = 'bold 1.35px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('GNOME JAIL', 15, 38.4);
}

function tree(g) {
  poly(g, [[80.5, 68], [80.8, 46], [83.2, 46], [83.8, 68]], '#6b4423');
  poly(g, [[81, 54], [76, 49], [77, 48], [82, 52]], '#6b4423');
  const r = rng(5);
  for (let i = 0; i < 22; i++) { const a = r() * TAU, d = r() * 10; circ(g, 82 + Math.cos(a) * d, 44 + Math.sin(a) * d * 0.8, 5 + r() * 2, i % 3 ? '#2f7d32' : '#3a8f3c'); }
  for (let i = 0; i < 9; i++) { const a = r() * TAU, d = 3 + r() * 9; circ(g, 82 + Math.cos(a) * d, 44 + Math.sin(a) * d * 0.8, 0.9, '#e0352b'); }
}

function birdTable(g) {
  rect(g, 57.4, 66, 1.2, 12, '#7a5230');
  poly(g, [[55, 77.5], [61, 77.5], [59, 76], [57, 76]], '#7a5230');
  rect(g, 54, 65, 8, 1.2, '#8a5f36');
  poly(g, [[53, 62.5], [58, 59], [63, 62.5]], '#a33a2a');
  rect(g, 54.5, 62.5, 0.6, 2.5, '#8a5f36'); rect(g, 61, 62.5, 0.6, 2.5, '#8a5f36');
  circ(g, 56, 64.3, 0.5, '#f1d48a'); circ(g, 59.5, 64.3, 0.5, '#f1d48a');
}

function stoneFrog(g) {
  ell(g, 30, 89, 3, 1.8, '#8f9a8a'); circ(g, 28.6, 87.4, 1, '#8f9a8a'); circ(g, 31.4, 87.4, 1, '#8f9a8a');
  circ(g, 28.6, 87.2, 0.4, '#3a3f3a'); circ(g, 31.4, 87.2, 0.4, '#3a3f3a');
}

function stoneHedgehog(g) {
  ell(g, 46, 90.5, 3.2, 1.8, '#8a8378');
  for (let i = 0; i < 7; i++) poly(g, [[43.5 + i * 0.8, 89.5], [44 + i * 0.8, 88], [44.5 + i * 0.8, 89.5]], '#77706a');
  circ(g, 49, 90.4, 0.35, '#2a2a2a');
}

function pot(x, y, flower) {
  return g => {
    poly(g, [[x - 3, y - 5], [x + 3, y - 5], [x + 2.2, y], [x - 2.2, y]], '#c4683a');
    rect(g, x - 3.3, y - 5.6, 6.6, 1.1, '#d27a4a');
    for (let i = 0; i < 6; i++) circ(g, x - 2.2 + i * 0.9, y - 6.8 - (i % 2), 1.3, '#2f7d32');
    for (let i = 0; i < 4; i++) circ(g, x - 1.8 + i * 1.2, y - 7.6 - (i % 2) * 0.8, 0.8, flower);
  };
}

// Each prop has the y of its base, which decides whether a gnome is in front of it or behind.
// stone: true for the real stone gnome, drawn by draw.js with the gnome artwork.
export const PROPS = [
  { y: 52, draw: shed },
  { y: 68, draw: tree, tree: true },
  { y: 77.5, draw: birdTable },
  { y: 89, draw: stoneFrog },
  { y: STONE_GNOME.y, stone: true },
  { y: 90.5, draw: stoneHedgehog },
  { y: 146, draw: pot(38, 146, '#ff4d6d') },
  { y: 146, draw: pot(62, 146, '#ffd23f') },
];
