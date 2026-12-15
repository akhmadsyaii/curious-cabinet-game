// Builds one cabinet: a grid of curiosities for the left panel, then a
// right panel that is the same grid with N quiet mutations applied.
// A difference record keeps the slot, the kind of change and where to ring.
import { SCENES, OBJECT_COLORS } from './config.js';
import { makeRng, shuffle, pick } from './rng.js';

const MUTATIONS = ['gone', 'recolor', 'pattern', 'shrink', 'grow', 'flip', 'star', 'tilt', 'shift'];

function cloneItem(it) { return Object.assign({}, it); }

function mutate(rng, item, kind) {
  const it = cloneItem(item);
  if (kind === 'gone') it.gone = true;
  else if (kind === 'recolor') {
    let c = pick(rng, OBJECT_COLORS);
    if (c === it.color) c = OBJECT_COLORS[(OBJECT_COLORS.indexOf(c) + 5) % OBJECT_COLORS.length];
    it.color = c;
  } else if (kind === 'pattern') it.pattern = !it.pattern;
  else if (kind === 'shrink') it.scale = (it.scale || 1) * 0.68;
  else if (kind === 'grow') it.scale = (it.scale || 1) * 1.32;
  else if (kind === 'flip') it.flip = !it.flip;
  else if (kind === 'star') it.star = !it.star;
  else if (kind === 'tilt') it.tilt = (it.tilt || 0) + (rng() < 0.5 ? -0.34 : 0.34);
  else if (kind === 'shift') { it.dx = (it.dx || 0) + (rng() < 0.5 ? -0.55 : 0.55); }
  return it;
}

// Flip only reads as a difference on asymmetric curiosities.
const FLIPPABLE = new Set(['key', 'teapot', 'fish', 'telescope', 'anchor', 'magnifier', 'owl', 'beetle', 'shell']);

export function buildScene(sceneIndex, seed) {
  const def = SCENES[sceneIndex];
  const rng = makeRng(seed * 7919 + sceneIndex * 104729 + 13);
  const slots = def.cols * def.rows;
  const types = [];
  while (types.length < slots) types.push.apply(types, shuffle(rng, def.pool));
  const left = [];
  for (let i = 0; i < slots; i++) {
    left.push({
      type: types[i],
      color: pick(rng, OBJECT_COLORS),
      pattern: rng() < 0.45,
      flip: rng() < 0.3,
      scale: 0.88 + rng() * 0.2,
      tilt: 0, dx: 0, dy: 0, star: false, gone: false,
    });
  }
  // Choose difference slots spread across the wall, never two neighbours
  // in the same row touching, so each find is its own hunt.
  const order = shuffle(rng, left.map((_, i) => i));
  const chosen = [];
  for (const idx of order) {
    if (chosen.length >= def.diffs) break;
    const col = idx % def.cols;
    const row = Math.floor(idx / def.cols);
    const crowded = chosen.some((c) => {
      const cc = c % def.cols;
      const cr = Math.floor(c / def.cols);
      return cr === row && Math.abs(cc - col) <= 1;
    });
    if (!crowded) chosen.push(idx);
  }
  for (const idx of order) {
    if (chosen.length >= def.diffs) break;
    if (!chosen.includes(idx)) chosen.push(idx);
  }
  const right = left.map(cloneItem);
  const diffs = chosen.map((slot, n) => {
    let kind = MUTATIONS[Math.floor(rng() * MUTATIONS.length)];
    if (kind === 'flip' && !FLIPPABLE.has(left[slot].type)) kind = 'pattern';
    if (kind === 'gone' && n === 0) kind = 'recolor';
    right[slot] = mutate(rng, left[slot], kind);
    return { slot, kind, found: false };
  });
  return { def, left, right, diffs };
}

// Slot geometry inside one panel, shared by rendering and hit-testing.
export function slotRect(def, panelX, panelY, panelW, panelH, slot) {
  const col = slot % def.cols;
  const row = Math.floor(slot / def.cols);
  const padX = 26;
  const top = 34;
  const cellW = (panelW - padX * 2) / def.cols;
  const cellH = (panelH - top - 22) / def.rows;
  return {
    cx: panelX + padX + cellW * (col + 0.5),
    cy: panelY + top + cellH * (row + 0.52),
    cellW, cellH, col, row,
    shelfY: panelY + top + cellH * (row + 1) - 6,
    r: Math.min(cellW, cellH) * 0.46,
  };
}

export function slotAt(def, panelX, panelY, panelW, panelH, x, y) {
  const padX = 26;
  const top = 34;
  const cellW = (panelW - padX * 2) / def.cols;
  const cellH = (panelH - top - 22) / def.rows;
  const col = Math.floor((x - panelX - padX) / cellW);
  const row = Math.floor((y - panelY - top) / cellH);
  if (col < 0 || col >= def.cols || row < 0 || row >= def.rows) return -1;
  return row * def.cols + col;
}
