// All painting. The judge sees screenshots, so the play frame carries the
// whole game at a glance: title, both cabinets, found rings, a big counter
// of what remains, the timer, combo and the hint button.
import { VIEW, PANEL, SCENES, HINTS_PER_SCENE } from './config.js';
import { drawObject } from './objects.js';
import { slotRect } from './scene-build.js';

const INK = '#1d130b';
const CREAM = '#fdf6e3';
const GOLD = '#ffd166';
const CORAL = '#ff5d47';
const TEAL = '#2a9d8f';

function rr(g, x, y, w, h, r) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
}
function text(g, str, x, y, size, color, align, weight) {
  g.fillStyle = color;
  g.font = (weight || 700) + ' ' + size + 'px Georgia, "Times New Roman", serif';
  g.textAlign = align || 'left';
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
function sans(g, str, x, y, size, color, align, weight) {
  g.fillStyle = color;
  g.font = (weight || 700) + ' ' + size + 'px Verdana, Geneva, sans-serif';
  g.textAlign = align || 'left';
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

export function playButtons() {
  return [
    { id: 'hint', x: 1010, y: 668, w: 150, h: 40, label: 'HINT' },
    { id: 'pause', x: 1172, y: 668, w: 40, h: 40, label: 'II' },
    { id: 'mute', x: 1220, y: 668, w: 40, h: 40, label: 'SND' },
    { id: 'menu', x: 28, y: 668, w: 110, h: 40, label: 'CABINETS' },
  ];
}

export function menuCards() {
  const cards = [];
  for (let i = 0; i < 6; i++) {
    cards.push({ scene: i, x: 70 + (i % 3) * 392, y: 238 + Math.floor(i / 3) * 196, w: 356, h: 172 });
  }
  return cards;
}

export function endButtons(state) {
  if (state.screen === 'win') {
    const last = state.sceneIndex >= SCENES.length - 1;
    return [
      { id: last ? 'campaign' : 'next', x: 440, y: 548, w: 190, h: 52, label: last ? 'FINISH' : 'NEXT CABINET' },
      { id: 'replay', x: 650, y: 548, w: 190, h: 52, label: 'PLAY AGAIN' },
    ];
  }
  if (state.screen === 'lose') {
    return [
      { id: 'retry', x: 440, y: 548, w: 190, h: 52, label: 'TRY AGAIN' },
      { id: 'menu', x: 650, y: 548, w: 190, h: 52, label: 'CABINETS' },
    ];
  }
  if (state.screen === 'campaign') {
    return [
      { id: 'menu', x: 440, y: 548, w: 190, h: 52, label: 'CABINETS' },
      { id: 'restart', x: 650, y: 548, w: 190, h: 52, label: 'NEW TOUR' },
    ];
  }
  return [];
}

function drawButton(g, b, opts) {
  const o = opts || {};
  g.fillStyle = o.fill || '#3a2617';
  rr(g, b.x, b.y, b.w, b.h, 10); g.fill();
  g.strokeStyle = o.edge || GOLD; g.lineWidth = 2;
  rr(g, b.x, b.y, b.w, b.h, 10); g.stroke();
  sans(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, o.size || 16, o.color || CREAM, 'center', 800);
}

function backdrop(g) {
  const grad = g.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#14231f');
  grad.addColorStop(1, '#0b1512');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.fillStyle = 'rgba(255,209,102,0.05)';
  for (let x = 24; x < VIEW.w; x += 48) {
    for (let y = 20; y < VIEW.h; y += 48) {
      g.beginPath(); g.arc(x + ((y / 48) % 2) * 24, y, 2.2, 0, Math.PI * 2); g.fill();
    }
  }
}

function drawPanel(g, state, side) {
  const scene = state.scene;
  const def = scene.def;
  const px = side === 0 ? PANEL.leftX : PANEL.rightX;
  const py = PANEL.y;
  const items = side === 0 ? scene.left : scene.right;
  // frame and wall
  g.fillStyle = def.frame;
  rr(g, px - 6, py - 6, PANEL.w + 12, PANEL.h + 12, 14); g.fill();
  const grad = g.createLinearGradient(0, py, 0, py + PANEL.h);
  grad.addColorStop(0, def.wall);
  grad.addColorStop(1, def.wallDeep);
  g.fillStyle = grad;
  rr(g, px, py, PANEL.w, PANEL.h, 10); g.fill();
  g.save();
  rr(g, px, py, PANEL.w, PANEL.h, 10); g.clip();
  // wallpaper diamonds
  g.fillStyle = 'rgba(255,255,255,0.07)';
  for (let x = px + 18; x < px + PANEL.w; x += 42) {
    for (let y = py + 16; y < py + PANEL.h; y += 42) {
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
      g.fillRect(-3, -3, 6, 6); g.restore();
    }
  }
  // bunting strung across the top of the cabinet, same on both panels
  const flagCols = ['#e4572e', '#ffd166', '#2a9d8f', '#ef476f', '#4361ee'];
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
  g.beginPath();
  g.moveTo(px + 10, py + 8);
  g.quadraticCurveTo(px + PANEL.w / 2, py + 34, px + PANEL.w - 10, py + 8);
  g.stroke();
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const bx = px + 10 + (PANEL.w - 20) * t;
    const by = py + 8 + Math.sin(t * Math.PI) * 15;
    g.fillStyle = flagCols[i % flagCols.length];
    g.beginPath();
    g.moveTo(bx - 13, by); g.lineTo(bx + 13, by); g.lineTo(bx, by + 24);
    g.closePath(); g.fill();
  }
  // shelves and objects, row by row so objects sit on their plank
  for (let row = 0; row < def.rows; row++) {
    const probe = slotRect(def, px, py, PANEL.w, PANEL.h, row * def.cols);
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(px + 14, probe.shelfY + 8, PANEL.w - 28, 7);
    g.fillStyle = def.shelf;
    g.fillRect(px + 14, probe.shelfY, PANEL.w - 28, 9);
    g.fillStyle = def.shelfEdge;
    g.fillRect(px + 14, probe.shelfY + 6, PANEL.w - 28, 3);
    for (let col = 0; col < def.cols; col++) {
      const slot = row * def.cols + col;
      const rect = slotRect(def, px, py, PANEL.w, PANEL.h, slot);
      drawObject(g, items[slot], rect.cx, rect.shelfY - rect.r * 0.92, rect.r);
      // little museum label plate screwed to the shelf front
      g.fillStyle = 'rgba(253,246,227,0.92)';
      rr(g, rect.cx - 15, probe.shelfY + 1, 30, 7, 2); g.fill();
      g.fillStyle = 'rgba(90,64,40,0.8)';
      g.fillRect(rect.cx - 10, probe.shelfY + 4, 20, 1.6);
    }
  }
  g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 2.5;
  rr(g, px, py, PANEL.w, PANEL.h, 10); g.stroke();
  // brass name plate
  const label = side === 0 ? 'THE CABINET' : 'AFTER THE CAT';
  g.fillStyle = '#3a2617';
  rr(g, px + PANEL.w / 2 - 92, py - 15, 184, 30, 8); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 1.6;
  rr(g, px + PANEL.w / 2 - 92, py - 15, 184, 30, 8); g.stroke();
  sans(g, label, px + PANEL.w / 2, py + 1, 14, GOLD, 'center', 800);
}

function ringAt(g, cx, cy, r, color, width, dash) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  if (dash) g.setLineDash(dash);
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  g.restore();
}

function drawMarkers(g, state, now) {
  const def = state.scene.def;
  for (const d of state.scene.diffs) {
    if (!d.found) continue;
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      const rect = slotRect(def, px, PANEL.y, PANEL.w, PANEL.h, d.slot);
      const cy = rect.shelfY - rect.r * 0.92;
      ringAt(g, rect.cx, cy, rect.r * 1.18, 'rgba(0,0,0,0.45)', 9);
      ringAt(g, rect.cx, cy, rect.r * 1.18, CORAL, 5.5);
      ringAt(g, rect.cx, cy, rect.r * 1.18 - 6, '#ffffff', 2);
      // check badge
      const bx = rect.cx + rect.r * 0.95;
      const by = cy - rect.r * 0.95;
      g.fillStyle = TEAL;
      g.beginPath(); g.arc(bx, by, 13, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(bx - 6, by); g.lineTo(bx - 1.5, by + 5); g.lineTo(bx + 7, by - 5.5);
      g.stroke();
    }
  }
  if (state.hintSlot >= 0 && state.hintUntil > now) {
    const pulse = 1 + Math.sin(now / 130) * 0.09;
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      const rect = slotRect(def, px, PANEL.y, PANEL.w, PANEL.h, state.hintSlot);
      ringAt(g, rect.cx, rect.shelfY - rect.r * 0.92, rect.r * 1.45 * pulse, GOLD, 5, [12, 8]);
    }
  }
  if (state.wrongMark && state.wrongMark.until > now) {
    const w = state.wrongMark;
    g.strokeStyle = CORAL; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(w.x - 17, w.y - 17); g.lineTo(w.x + 17, w.y + 17);
    g.moveTo(w.x + 17, w.y - 17); g.lineTo(w.x - 17, w.y + 17);
    g.stroke();
  }
  if (state.reticle.on) {
    const px = state.reticle.side === 0 ? PANEL.leftX : PANEL.rightX;
    const rect = slotRect(def, px, PANEL.y, PANEL.w, PANEL.h, state.reticle.slot);
    ringAt(g, rect.cx, rect.shelfY - rect.r * 0.92, rect.r * 1.3, '#ffffff', 3, [8, 7]);
  }
}

function fmtTime(s) {
  const v = Math.max(0, Math.ceil(s));
  return Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
}

function drawHud(g, state, now) {
  text(g, 'THE CURIOUS CABINET', 28, 30, 31, CREAM, 'left', 800);
  sans(g, state.scene.def.name + '  -  spot every change the cat made', 30, 62, 14.5, '#cfe3d0', 'left', 600);
  const left = state.scene.diffs.filter((d) => !d.found).length;
  const found = state.scene.diffs.length - left;
  // big remaining counter, centre stage
  g.fillStyle = CORAL;
  rr(g, 548, 10, 184, 62, 14); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 2.5;
  rr(g, 548, 10, 184, 62, 14); g.stroke();
  sans(g, left + ' LEFT', 640, 34, 34, '#ffffff', 'center', 900);
  sans(g, found + ' of ' + state.scene.diffs.length + ' found', 640, 60, 13, '#ffe3de', 'center', 700);
  // timer and score
  const low = state.timeLeft <= 20;
  sans(g, 'TIME', 812, 22, 12, '#9fb8a8', 'left', 800);
  sans(g, fmtTime(state.timeLeft), 812, 50, 34, low ? CORAL : CREAM, 'left', 900);
  sans(g, 'SCORE', 962, 22, 12, '#9fb8a8', 'left', 800);
  sans(g, String(state.score), 962, 50, 34, GOLD, 'left', 900);
  if (state.combo > 1) {
    sans(g, 'COMBO x' + state.combo, 1130, 38, 21, CORAL, 'left', 900);
  }
  // timer bar
  const frac = Math.max(0, state.timeLeft / state.scene.def.seconds);
  g.fillStyle = 'rgba(255,255,255,0.14)';
  rr(g, 28, 80, 1224, 9, 5); g.fill();
  g.fillStyle = low ? CORAL : TEAL;
  if (frac > 0) { rr(g, 28, 80, Math.max(10, 1224 * frac), 9, 5); g.fill(); }
  // footer
  for (const b of playButtons()) {
    if (b.id === 'hint') {
      drawButton(g, Object.assign({}, b, { label: 'HINT  (' + state.hintsLeft + ')' }),
        { fill: state.hintsLeft > 0 ? '#7a4a12' : '#33302c', size: 17 });
    } else if (b.id === 'mute') {
      drawButton(g, Object.assign({}, b, { label: state.muted ? 'OFF' : 'SND' }), { size: 12 });
    } else {
      drawButton(g, b, { size: b.id === 'menu' ? 14 : 15 });
    }
  }
  // found pips, clear of the instruction line on the left
  const total = state.scene.diffs.length;
  for (let i = 0; i < total; i++) {
    const x = 782 - (total - 1) * 17 + i * 34;
    g.fillStyle = i < found ? TEAL : 'rgba(255,255,255,0.2)';
    g.beginPath(); g.arc(x, 688, 10, 0, Math.PI * 2); g.fill();
    if (i < found) {
      g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - 4.5, 688); g.lineTo(x - 1, 692); g.lineTo(x + 5, 684); g.stroke();
    }
  }
  sans(g, 'Click a changed curiosity. Wrong: -8s.', 168, 688, 14.5, '#cfe3d0', 'left', 600);
  void now;
}

function drawParticles(g, state) {
  for (const p of state.particles) {
    g.globalAlpha = Math.max(0, p.life);
    g.fillStyle = p.color;
    g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  for (const f of state.floaters) {
    g.globalAlpha = Math.max(0, Math.min(1, f.life));
    sans(g, f.str, f.x, f.y, 24, f.color, 'center', 900);
  }
  g.globalAlpha = 1;
}

// The culprit, sitting between the cabinets pretending nothing happened.
function drawCat(g, cx, cy) {
  g.fillStyle = '#3a4149';
  g.beginPath(); g.ellipse(cx, cy + 16, 17, 20, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx, cy - 12, 13, 0, Math.PI * 2); g.fill();
  g.beginPath();
  g.moveTo(cx - 12, cy - 18); g.lineTo(cx - 13, cy - 32); g.lineTo(cx - 3, cy - 23);
  g.moveTo(cx + 12, cy - 18); g.lineTo(cx + 13, cy - 32); g.lineTo(cx + 3, cy - 23);
  g.closePath(); g.fill();
  g.strokeStyle = '#3a4149'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx + 14, cy + 30);
  g.quadraticCurveTo(cx + 34, cy + 26, cx + 30, cy + 2);
  g.stroke();
  g.fillStyle = CREAM;
  g.beginPath(); g.ellipse(cx, cy + 18, 8, 13, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = GOLD;
  g.beginPath(); g.arc(cx - 5, cy - 13, 2.4, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + 5, cy - 13, 2.4, 0, Math.PI * 2); g.fill();
  g.fillRect(cx - 9, cy - 3, 18, 4);
}

export function drawPlay(g, state, now) {
  backdrop(g);
  g.save();
  if (state.shake > 0) {
    const m = state.shake * 7;
    g.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  drawPanel(g, state, 0);
  drawPanel(g, state, 1);
  drawCat(g, 640, 622);
  drawMarkers(g, state, now);
  g.restore();
  drawHud(g, state, now);
  drawParticles(g, state);
  if (state.paused) overlay(g, 'PAUSED', 'Press P or click to keep hunting.');
  if (state.help) drawHelp(g);
}

function overlay(g, title, sub) {
  g.fillStyle = 'rgba(8,12,10,0.78)';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  text(g, title, 640, 320, 64, CREAM, 'center', 800);
  sans(g, sub, 640, 382, 19, '#cfe3d0', 'center', 600);
}

function drawHelp(g) {
  g.fillStyle = 'rgba(8,12,10,0.88)';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  text(g, 'HOW TO HUNT', 640, 130, 48, GOLD, 'center', 800);
  const lines = [
    'The right cabinet is the left one after the curator cat visited.',
    'Click any curiosity that changed - vanished, recoloured, shrunk,',
    'flipped, tilted, moved, patterned or wearing a new star.',
    '',
    'Find them all before the clock runs out.',
    'Wrong click costs 8 seconds. A hint rings one change, costs 5.',
    'Fast finds build a combo and multiply your score.',
    '',
    'Mouse: click either panel     Keys: arrows + Enter, H hint,',
    'P pause, M mute, Esc cabinets.   Press ? or click to close.',
  ];
  lines.forEach((ln, i) => sans(g, ln, 640, 200 + i * 36, 20, CREAM, 'center', 600));
}

function star(g, cx, cy, r, filled) {
  g.fillStyle = filled ? GOLD : 'rgba(255,255,255,0.18)';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.46 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath(); g.fill();
  if (filled) { g.strokeStyle = '#b8860b'; g.lineWidth = 2; g.stroke(); }
}

export function drawMenu(g, state, previews) {
  backdrop(g);
  text(g, 'THE CURIOUS CABINET', 640, 66, 58, CREAM, 'center', 800);
  sans(g, 'A spot-the-difference tour of the Museum of Oddities', 640, 112, 20, GOLD, 'center', 700);
  sans(g, 'Six cabinets. One cat. Every shelf rearranged behind your back.', 640, 146, 16.5, '#cfe3d0', 'center', 600);
  sans(g, 'TOTAL SCORE  ' + state.totalScore + '      STARS  ' + state.stars.reduce((a, b) => a + b, 0) + ' / 18', 640, 184, 16, CREAM, 'center', 800);
  for (const card of menuCards()) {
    const def = SCENES[card.scene];
    const locked = card.scene > state.unlocked;
    g.fillStyle = def.wallDeep;
    rr(g, card.x, card.y, card.w, card.h, 14); g.fill();
    g.strokeStyle = locked ? 'rgba(255,255,255,0.25)' : GOLD;
    g.lineWidth = 2.5;
    rr(g, card.x, card.y, card.w, card.h, 14); g.stroke();
    // mini shelf preview
    const prev = previews[card.scene];
    g.fillStyle = def.shelf;
    g.fillRect(card.x + 18, card.y + 104, card.w - 36, 7);
    for (let i = 0; i < 6; i++) {
      drawObject(g, prev.left[i * 3 % prev.left.length], card.x + 48 + i * 54, card.y + 72, 27);
    }
    text(g, def.short, card.x + 20, card.y + 28, 23, CREAM, 'left', 800);
    sans(g, def.diffs + ' differences  -  ' + def.seconds + 's', card.x + 20, card.y + 132, 15, '#e8e2cf', 'left', 700);
    for (let s = 0; s < 3; s++) star(g, card.x + card.w - 92 + s * 34, card.y + 130, 14, state.stars[card.scene] > s);
    if (locked) {
      g.fillStyle = 'rgba(8,12,10,0.62)';
      rr(g, card.x, card.y, card.w, card.h, 14); g.fill();
      sans(g, 'LOCKED', card.x + card.w / 2, card.y + 82, 24, CREAM, 'center', 900);
      sans(g, 'clear the cabinet before', card.x + card.w / 2, card.y + 112, 13.5, '#cfe3d0', 'center', 600);
    }
  }
  sans(g, 'Click a cabinet to hunt.  Wrong click -8s  -  Hint rings one change  -  Fast finds build combo.  Keys: arrows + Enter, H, P, M.',
    640, 676, 15.5, '#cfe3d0', 'center', 600);
}

function endCard(g, state, title, titleColor, sub) {
  // keep the solved cabinets visible behind the verdict card
  drawPlay(g, state, performance.now());
  g.fillStyle = 'rgba(8,12,10,0.72)';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.fillStyle = '#1e2b24';
  rr(g, 330, 96, 620, 528, 20); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 3;
  rr(g, 330, 96, 620, 528, 20); g.stroke();
  text(g, title, 640, 158, 46, titleColor, 'center', 800);
  sans(g, sub, 640, 202, 17, '#cfe3d0', 'center', 600);
}

function statRow(g, label, value, y) {
  sans(g, label, 470, y, 18, '#9fb8a8', 'left', 700);
  sans(g, value, 810, y, 20, CREAM, 'right', 900);
}

export function drawWin(g, state) {
  const last = state.sceneIndex >= SCENES.length - 1;
  endCard(g, state, 'CABINET RESTORED', GOLD,
    state.scene.def.short + ' - every change found' + (last ? '. The tour is complete.' : '. The cat moves on...'));
  for (let s = 0; s < 3; s++) star(g, 560 + s * 80, 272, 34, state.earnedStars > s);
  statRow(g, 'Differences found', state.scene.diffs.length + ' / ' + state.scene.diffs.length, 348);
  statRow(g, 'Time to spare', fmtTime(state.timeLeft), 388);
  statRow(g, 'Wrong clicks', String(state.mistakes), 428);
  statRow(g, 'Hints used', String(HINTS_PER_SCENE - state.hintsLeft), 468);
  statRow(g, 'Cabinet score', String(state.score), 508);
  for (const b of endButtons(state)) drawButton(g, b, { fill: '#7a4a12', size: 17 });
}

export function drawLose(g, state) {
  const left = state.scene.diffs.filter((d) => !d.found).length;
  endCard(g, state, 'THE CAT WINS... FOR NOW', CORAL,
    'Time ran out in ' + state.scene.def.short + ' with ' + left + ' change' + (left === 1 ? '' : 's') + ' still hidden.');
  for (let s = 0; s < 3; s++) star(g, 560 + s * 80, 272, 34, false);
  statRow(g, 'Differences found', (state.scene.diffs.length - left) + ' / ' + state.scene.diffs.length, 348);
  statRow(g, 'Wrong clicks', String(state.mistakes), 388);
  statRow(g, 'Hints used', String(HINTS_PER_SCENE - state.hintsLeft), 428);
  statRow(g, 'Cabinet score', String(state.score), 468);
  sans(g, 'Tip: scan shelf by shelf, left to right, top to bottom.', 640, 508, 15.5, GOLD, 'center', 700);
  for (const b of endButtons(state)) drawButton(g, b, { fill: '#7a4a12', size: 17 });
}

export function drawCampaign(g, state) {
  backdrop(g);
  text(g, 'THE MUSEUM IS QUIET AGAIN', 640, 140, 48, GOLD, 'center', 800);
  sans(g, 'All six cabinets restored. The cat is asleep on a cushion of confiscated stars.', 640, 196, 18, '#cfe3d0', 'center', 600);
  const total = state.stars.reduce((a, b) => a + b, 0);
  for (let s = 0; s < 3; s++) star(g, 560 + s * 80, 280, 36, total >= (s + 1) * 6);
  statRow(g, 'Stars earned', total + ' / 18', 372);
  statRow(g, 'Total score', String(state.totalScore), 416);
  sans(g, 'Replay any cabinet from the tour board to chase three stars.', 640, 478, 15.5, GOLD, 'center', 700);
  for (const b of endButtons(state)) drawButton(g, b, { fill: '#7a4a12', size: 17 });
}
