// Everything about Ron and Phil's garden and the gnomes that a family member might want to change.
// The world is 100 units wide and 160 tall. y = 0 is the far end of the garden (the back fence),
// y = 160 is the patio at the back door where Ron and Phil stand.

export const WORLD = { w: 100, h: 160 };

export const TITLE = 'Gnome Watch';
export const MADE_FOR = 'Made for Ron and Phil, Christmas 2026';

// Shown after Night 7. Jen and Beef: put your own words here.
export const ENDING = {
  heading: 'Merry Christmas, Ron and Phil!',
  lines: [
    'Every last gnome is safely locked in the shed.',
    'Your garden is gnome-free, at least until next year.',
    'Thank you both for being wonderful. Have a lovely Christmas.',
  ],
  sign: 'Lots of love, Jen and Beef xx',
};

// Where gnomes come in: the back fence (top), the hedges (sides) and round the house (bottom).
export const ENTRIES = {
  gate:   { x: 50, y: 27 },
  fenceL: { x: 22, y: 26 },
  fenceR: { x: 64, y: 26 },
  hedgeL: { x: 1,  y: 92 },
  hedgeR: { x: 99, y: 84 },
  sideL:  { x: 1,  y: 124 },
  sideR:  { x: 99, y: 120 },
  houseL: { x: 16, y: 160 },
  houseR: { x: 84, y: 160 },
};
const ALL = Object.keys(ENTRIES);

// A gnome left too long turns to stone and stays in the garden, night after night.
// This many stone gnomes and the gnomes have taken over: the night starts again with the garden cleared.
export const MAX_STONES = 6;

// Hiding spots. kind decides which gnomes go there: bed for most, shed for hiders (peeping out
// from behind the shed), tree for climbers (perch is the branch), stone for the ones pretending
// to be ornaments. When Ron and Phil's real garden goes in, move these to match js/garden.js.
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

// One name per gnome, in the order they turn up, night by night (5+7+9+11+13+15+18 = 78).
export const NAMES = [
  'Norman', 'Gordon', 'Pip', 'Big Clive', 'Sir Pottington',
  'Dennis', 'Little Trevor', 'Barry', 'Keith', 'Mavis', 'Old Percy', 'Doris',
  'Brian', 'Wilf', 'Nigel', 'Sprout', 'Ethel', 'Cuthbert', 'Dave', 'Speedy Steve', 'Bernard',
  'Pumpkin', 'Lionel', 'Frank', 'Zippy Zak', 'Hilda', 'Albert', 'Humphrey', 'Monty', 'Twiggy', 'Reg', 'Clem',
  'Ivy', 'Wonky Bob', 'Stan', 'Pebble', 'Ernie', 'Gertie', 'Archie', 'Basil', 'Colin', 'Daphne', 'Eric', 'Fergus', 'Mabel',
  'Ted', 'Sidney', 'Bert', 'Winnie', 'Rupert', 'Kevin', 'Agnes', 'Toby', 'Marjorie', 'Bob the Bold', 'Cyril', 'Peggy', 'Gnigel', 'Ronnie', 'Hector',
  'Gnorman, King of the Gnomes', 'Bunty', 'Neville', 'Muriel', 'Tiny Tim', 'Graham', 'Edna', 'Wobbly Walter', 'Ruby', 'Duncan', 'Florence', 'Ozzie', 'Pickles', 'Desmond', 'Betty', 'Squeaky Sam', 'Maurice', 'Lottie',
];

// kinds: normal, hider (behind the shed), pretender (stands still by the stone ornaments),
// runner (fast), climber (up the tree), boss (Gnorman).
// stone: seconds a gnome can be in the dark before it turns to stone. gap: seconds between gnomes.
export const NIGHTS = [
  {
    gnomes: ['normal', 'normal', 'normal', 'normal', 'normal'], entries: ['gate'], together: 1, speed: 7, beam: 25, gap: 2.5, stone: 20,
    intro: 'Gnomes are creeping into your garden! Shine your torch on a gnome and keep it there to catch it.',
  },
  {
    gnomes: ['normal', 'hider', 'normal', 'normal', 'hider', 'normal', 'normal'], entries: ALL, together: 3, speed: 7.5, beam: 24, gap: 2, stone: 11,
    intro: 'Now they come from every side! Catch them quickly, or they turn to stone. Some hide behind the shed.',
  },
  {
    gnomes: ['normal', 'pretender', 'normal', 'hider', 'normal', 'pretender', 'normal', 'normal', 'hider'], entries: ALL, together: 3, speed: 8, beam: 23, gap: 1.8, stone: 10,
    intro: 'Sneaky! Some gnomes stand very still by the stone ornaments to fool you.',
  },
  {
    gnomes: ['normal', 'normal', 'hider', 'normal', 'pretender', 'normal', 'normal', 'hider', 'normal', 'pretender', 'normal'], entries: ALL, together: 4, pairs: true, speed: 8.5, beam: 22, gap: 1.6, stone: 9,
    intro: 'Gnomes are coming in two at a time!',
  },
  {
    gnomes: ['normal', 'runner', 'normal', 'hider', 'normal', 'runner', 'pretender', 'normal', 'normal', 'runner', 'hider', 'normal', 'normal'], entries: ALL, together: 4, speed: 9, beam: 21, gap: 1.4, stone: 8.5,
    intro: 'Watch out for the speedy ones in running shoes!',
  },
  {
    gnomes: ['normal', 'climber', 'normal', 'hider', 'runner', 'normal', 'pretender', 'climber', 'normal', 'runner', 'normal', 'hider', 'normal', 'pretender', 'normal'], entries: ALL, together: 5, speed: 9.5, beam: 20, gap: 1.2, stone: 8,
    intro: 'One of them has climbed the apple tree! Shine your torch up into the branches.',
  },
  {
    gnomes: ['boss', 'normal', 'runner', 'hider', 'normal', 'climber', 'pretender', 'normal', 'runner', 'hider', 'normal', 'normal', 'runner', 'climber', 'normal', 'pretender', 'hider', 'normal'], entries: ALL, together: 6, speed: 10, beam: 20, gap: 1, stone: 8,
    intro: 'Gnorman, King of the Gnomes, has brought his whole gang! He is big, so hold the light on him a bit longer.',
  },
];

export const KINDS = {
  normal:    { speed: 1,   size: 1,   hold: 1,   spot: 'bed' },
  hider:     { speed: 1,   size: 1,   hold: 1,   spot: 'shed' },
  pretender: { speed: 0.9, size: 1,   hold: 1,   spot: 'stone' },
  runner:    { speed: 2,   size: 1,   hold: 1,   spot: 'bed' },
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
