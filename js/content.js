// Everything about Ron's garden and the gnomes that a family member might want to change.
// The world is 100 units wide and 160 tall. y = 0 is the far end of the garden (the back fence),
// y = 160 is the patio at the back door where Ron stands.

export const WORLD = { w: 100, h: 160 };

export const TITLE = 'Gnome Watch';
export const MADE_FOR = 'Made for Ron, Christmas 2026';

// Shown after Night 7. Jen and Beef: put your own words here.
export const ENDING = {
  heading: 'Merry Christmas, Ron!',
  lines: [
    'Every last gnome is safely locked in the shed.',
    'Your garden is gnome-free, at least until next year.',
    'Thank you for being wonderful. Have a lovely Christmas.',
  ],
  sign: 'Lots of love, Jen and Beef xx',
};

// Where gnomes come in. dir is the way they step into the garden.
export const ENTRIES = {
  gate:   { x: 50, y: 27, label: 'the gate' },
  fenceL: { x: 22, y: 26, label: 'the fence' },
  fenceR: { x: 64, y: 26, label: 'the fence' },
  hedgeL: { x: 6,  y: 92, label: 'the hedge' },
  hedgeR: { x: 94, y: 84, label: 'the hedge' },
};

// Hiding spots. kind decides which gnomes go there: bed for most, shed for hiders (peeping out
// from behind the shed), tree for climbers (perch is the branch), stone for the ones pretending
// to be ornaments. When Ron's real garden goes in, move these to match js/garden.js.
export const SPOTS = [
  { id: 'bedL1', x: 13, y: 129, kind: 'bed' },
  { id: 'bedL2', x: 28, y: 133, kind: 'bed' },
  { id: 'bedR1', x: 72, y: 133, kind: 'bed' },
  { id: 'bedR2', x: 87, y: 129, kind: 'bed' },
  { id: 'pond',  x: 69, y: 104, kind: 'bed' },
  { id: 'bird',  x: 53, y: 78,  kind: 'bed' },
  { id: 'back',  x: 38, y: 33,  kind: 'bed' },
  { id: 'pots',  x: 50, y: 149, kind: 'bed' },
  { id: 'veg',   x: 79, y: 37,  kind: 'bed' },
  { id: 'shedL', x: 8.5, y: 49, kind: 'shed' },
  { id: 'shedR', x: 32.5, y: 49, kind: 'shed' },
  { id: 'tree',  x: 82, y: 68, kind: 'tree', perch: { x: 79, y: 53 } },
  { id: 'stone1', x: 25, y: 93, kind: 'stone' },
  { id: 'stone2', x: 51, y: 95, kind: 'stone' },
];

// The real stone gnome ornament. It can't be caught.
export const STONE_GNOME = { x: 38, y: 88 };

// One name per gnome, in the order they turn up, night by night (3+4+5+6+8+10+12 = 48).
export const NAMES = [
  'Norman', 'Gordon', 'Pip',
  'Big Clive', 'Sir Pottington', 'Dennis', 'Little Trevor',
  'Barry', 'Keith', 'Mavis', 'Old Percy', 'Doris',
  'Brian', 'Wilf', 'Nigel', 'Sprout', 'Ethel', 'Cuthbert',
  'Dave', 'Speedy Steve', 'Bernard', 'Pumpkin', 'Lionel', 'Frank', 'Zippy Zak', 'Hilda',
  'Albert', 'Humphrey', 'Monty', 'Twiggy', 'Reg', 'Clem', 'Ivy', 'Wonky Bob', 'Stan', 'Pebble',
  'Gnorman, King of the Gnomes', 'Ernie', 'Gertie', 'Archie', 'Basil', 'Colin', 'Daphne', 'Eric', 'Fergus', 'Mabel', 'Ted', 'Sidney',
];

// kinds: normal, hider (behind the shed), pretender (stands still by the stone ornaments),
// runner (fast), climber (up the tree), boss (Gnorman).
export const NIGHTS = [
  {
    gnomes: ['normal', 'normal', 'normal'], entries: ['gate'], together: 1, speed: 3.2, beam: 26, gap: 9,
    intro: 'Gnomes are creeping into your garden! Shine your torch on a gnome and keep it there to catch it.',
  },
  {
    gnomes: ['normal', 'hider', 'normal', 'hider'], entries: ['gate', 'fenceL', 'fenceR'], together: 2, speed: 3.6, beam: 25, gap: 9,
    intro: 'Some gnomes hide behind the shed. Look for a hat poking out!',
  },
  {
    gnomes: ['normal', 'pretender', 'normal', 'pretender', 'hider'], entries: ['gate', 'fenceL', 'fenceR'], together: 2, speed: 3.8, beam: 24, gap: 9,
    intro: 'Sneaky! Some gnomes stand very still by the stone ornaments. The grey gnome is a real ornament. The coloured ones are not!',
  },
  {
    gnomes: ['normal', 'normal', 'hider', 'normal', 'pretender', 'normal'], entries: ['hedgeL', 'hedgeR'], together: 3, pairs: true, speed: 4, beam: 23, gap: 10,
    intro: 'Gnomes are coming through both hedges at once!',
  },
  {
    gnomes: ['normal', 'runner', 'normal', 'hider', 'normal', 'runner', 'pretender', 'normal'], entries: ['gate', 'fenceL', 'fenceR', 'hedgeL', 'hedgeR'], together: 3, speed: 4, beam: 22, gap: 7,
    intro: 'Watch out for the speedy ones in running shoes!',
  },
  {
    gnomes: ['normal', 'climber', 'normal', 'hider', 'runner', 'normal', 'pretender', 'climber', 'normal', 'normal'], entries: ['gate', 'fenceL', 'fenceR', 'hedgeL', 'hedgeR'], together: 3, speed: 4.2, beam: 21, gap: 7,
    intro: 'One of them has climbed the apple tree! Shine your torch up into the branches.',
  },
  {
    gnomes: ['boss', 'normal', 'runner', 'hider', 'normal', 'climber', 'pretender', 'normal', 'runner', 'hider', 'normal', 'normal'], entries: ['gate', 'fenceL', 'fenceR', 'hedgeL', 'hedgeR'], together: 4, speed: 4.2, beam: 21, gap: 6,
    intro: 'Gnorman, King of the Gnomes, has brought his whole gang! He is big, so hold the light on him a bit longer.',
  },
];

export const KINDS = {
  normal:    { speed: 1,   size: 1,   hold: 1,   spot: 'bed' },
  hider:     { speed: 1,   size: 1,   hold: 1,   spot: 'shed' },
  pretender: { speed: 0.9, size: 1,   hold: 1,   spot: 'stone' },
  runner:    { speed: 2.6, size: 1,   hold: 1,   spot: 'bed' },
  climber:   { speed: 1,   size: 1,   hold: 1,   spot: 'tree' },
  boss:      { speed: 0.8, size: 1.6, hold: 2.5, spot: 'bed' },
};

// Hat and coat colours, picked in turn.
export const HATS = ['#e8352b', '#ff8a1e', '#2e9be8', '#ec4fa8', '#3fc64a', '#ffd31a', '#9b59ff'];
export const COATS = ['#2b6fd6', '#2f9e47', '#c0392b', '#8e44ad', '#e67e22', '#16a085'];

export const DAWN_LINES = [
  'The garden is safe. Time for a cup of tea!',
  'Not a gnome in sight. Well done!',
  'Every gnome is locked in the shed.',
  'The neighbours will be very impressed.',
];
