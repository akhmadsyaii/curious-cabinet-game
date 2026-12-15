// The Curious Cabinet: six museum cabinets, each a denser hunt than the last.
// A scene is a wall of shelves; the right panel is the same wall after the
// curator's cat has been at it. Palettes are per-cabinet so no two hunts
// read alike at a glance.
export const VIEW = { w: 1280, h: 720 };
export const PANEL = { y: 104, h: 552, w: 592, leftX: 28, rightX: 660 };
export const WRONG_PENALTY_S = 8;
export const HINT_COST_S = 5;
export const HINTS_PER_SCENE = 3;
export const COMBO_WINDOW_S = 7;

export const OBJECT_COLORS = [
  '#e4572e', '#f2a541', '#2a9d8f', '#4361ee', '#9b5de5',
  '#ef476f', '#06d6a0', '#ffd166', '#118ab2', '#e0aaff',
  '#90be6d', '#f28482',
];

export const SCENES = [
  {
    name: 'Cabinet I - The Insect Drawer',
    short: 'Insect Drawer',
    diffs: 5, seconds: 110, cols: 5, rows: 4,
    wall: '#cfe3d0', wallDeep: '#a8c6a4', shelf: '#7a4a2b', shelfEdge: '#5d3620',
    frame: '#3e2a1a', accent: '#e4572e', paper: '#fdf6e3',
    pool: ['beetle', 'jar', 'plant', 'egg', 'mushroom', 'shell', 'magnifier', 'book', 'crystal', 'key'],
  },
  {
    name: 'Cabinet II - Relics of the Deep',
    short: 'Relics of the Deep',
    diffs: 7, seconds: 125, cols: 6, rows: 4,
    wall: '#173f5f', wallDeep: '#0f2c44', shelf: '#8a5a33', shelfEdge: '#68401f',
    frame: '#0a1f30', accent: '#ffd166', paper: '#eaf6fb',
    pool: ['anchor', 'shell', 'fish', 'jar', 'compass', 'egg', 'key', 'gem', 'scroll', 'teapot', 'crystal', 'book'],
  },
  {
    name: 'Cabinet III - The Clockwork Vault',
    short: 'Clockwork Vault',
    diffs: 8, seconds: 135, cols: 6, rows: 4,
    wall: '#4a2c5a', wallDeep: '#351e42', shelf: '#6e4525', shelfEdge: '#4f3018',
    frame: '#241331', accent: '#f2a541', paper: '#f7ead9',
    pool: ['clock', 'key', 'hourglass', 'gem', 'crown', 'mask', 'compass', 'jar', 'book', 'magnifier', 'crystal', 'egg'],
  },
  {
    name: 'Cabinet IV - The Botanical Press',
    short: 'Botanical Press',
    diffs: 9, seconds: 145, cols: 6, rows: 5,
    wall: '#5f7161', wallDeep: '#44543f', shelf: '#7a4a2b', shelfEdge: '#5d3620',
    frame: '#2c3a2a', accent: '#ffd166', paper: '#f4f1de',
    pool: ['plant', 'mushroom', 'jar', 'egg', 'beetle', 'book', 'shell', 'teapot', 'crystal', 'scroll', 'key', 'magnifier'],
  },
  {
    name: 'Cabinet V - The Astronomy Attic',
    short: 'Astronomy Attic',
    diffs: 10, seconds: 155, cols: 7, rows: 4,
    wall: '#1d2440', wallDeep: '#12172c', shelf: '#7a4a2b', shelfEdge: '#57331c',
    frame: '#0b0f1f', accent: '#ffd166', paper: '#e8ecff',
    pool: ['telescope', 'globe', 'clock', 'crystal', 'scroll', 'compass', 'owl', 'gem', 'hourglass', 'book', 'key', 'mask'],
  },
  {
    name: 'Cabinet VI - The Royal Treasury',
    short: 'Royal Treasury',
    diffs: 12, seconds: 170, cols: 7, rows: 5,
    wall: '#5e2129', wallDeep: '#40141b', shelf: '#8a5a33', shelfEdge: '#68401f',
    frame: '#2b0d12', accent: '#ffd166', paper: '#fbeed3',
    pool: ['crown', 'gem', 'key', 'mask', 'teapot', 'hourglass', 'globe', 'jar', 'book', 'crystal', 'compass', 'egg', 'owl', 'scroll'],
  },
];
