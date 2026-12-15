// The Curious Cabinet - state machine, input, timer, screenshot poses and
// the headless self-test. Rendering lives in render.js, the cabinets are
// built in scene-build.js, the curiosities drawn in objects.js.
import { VIEW, PANEL, SCENES, WRONG_PENALTY_S, HINT_COST_S, HINTS_PER_SCENE, COMBO_WINDOW_S } from './config.js';
import { buildScene, slotRect, slotAt } from './scene-build.js';
import { drawPlay, drawMenu, drawWin, drawLose, drawCampaign, playButtons, menuCards, endButtons } from './render.js';
import * as sfx from './audio.js';
import { makeRng } from './rng.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const baseSeed = Number(params.get('seed') || 7);

const state = {
  screen: 'menu',
  sceneIndex: 0,
  scene: null,
  seed: baseSeed,
  timeLeft: 0,
  score: 0,
  totalScore: 0,
  combo: 0,
  lastFindAt: -1e9,
  mistakes: 0,
  hintsLeft: HINTS_PER_SCENE,
  hintSlot: -1,
  hintUntil: 0,
  wrongMark: null,
  shake: 0,
  paused: false,
  help: false,
  muted: false,
  frozen: false,
  earnedStars: 0,
  unlocked: 0,
  stars: [0, 0, 0, 0, 0, 0],
  particles: [],
  floaters: [],
  reticle: { on: false, side: 0, slot: 0 },
  lastTickSecond: -1,
};

const previews = SCENES.map((_, i) => buildScene(i, baseSeed + i * 31));

function loadProgress() {
  try {
    const raw = localStorage.getItem('curious-cabinet-progress');
    if (!raw) return;
    const p = JSON.parse(raw);
    if (Array.isArray(p.stars) && p.stars.length === 6) state.stars = p.stars;
    state.unlocked = Math.min(5, Math.max(0, p.unlocked | 0));
    state.totalScore = p.totalScore | 0;
  } catch (e) { /* private mode: play without saving */ }
}

function saveProgress() {
  try {
    localStorage.setItem('curious-cabinet-progress', JSON.stringify({
      stars: state.stars, unlocked: state.unlocked, totalScore: state.totalScore,
    }));
  } catch (e) { /* ignore */ }
}

function startScene(index, seed) {
  state.sceneIndex = index;
  state.seed = seed;
  state.scene = buildScene(index, seed);
  state.screen = 'play';
  state.timeLeft = state.scene.def.seconds;
  state.score = 0;
  state.combo = 0;
  state.lastFindAt = -1e9;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hintSlot = -1;
  state.wrongMark = null;
  state.shake = 0;
  state.paused = false;
  state.help = false;
  state.particles = [];
  state.floaters = [];
  state.reticle = { on: false, side: 0, slot: 0 };
  state.lastTickSecond = -1;
}

function burst(slot) {
  const colors = ['#ffd166', '#ff5d47', '#2a9d8f', '#fdf6e3'];
  for (const px of [PANEL.leftX, PANEL.rightX]) {
    const rect = slotRect(state.scene.def, px, PANEL.y, PANEL.w, PANEL.h, slot);
    const cy = rect.shelfY - rect.r * 0.92;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      state.particles.push({
        x: rect.cx, y: cy,
        vx: Math.cos(a) * (60 + (i % 5) * 22),
        vy: Math.sin(a) * (60 + (i % 5) * 22) - 30,
        r: 3 + (i % 3), life: 1, color: colors[i % colors.length],
      });
    }
  }
}

function finishWin(now) {
  const frac = state.timeLeft / state.scene.def.seconds;
  let stars = 1;
  if (state.mistakes <= 2 && HINTS_PER_SCENE - state.hintsLeft <= 1) stars++;
  if (frac > 0.22) stars++;
  state.earnedStars = stars;
  state.score += Math.round(state.timeLeft) * 5;
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], stars);
  state.unlocked = Math.max(state.unlocked, Math.min(5, state.sceneIndex + 1));
  state.totalScore += state.score;
  saveProgress();
  state.screen = 'win';
  sfx.sndWin();
  void now;
}

function finishLose() {
  state.timeLeft = 0;
  state.screen = 'lose';
  sfx.sndLose();
}

function markSlot(slot, x, y, now) {
  if (state.screen !== 'play' || state.paused || state.help) return 'ignored';
  const diff = state.scene.diffs.find((d) => d.slot === slot);
  if (diff && !diff.found) {
    diff.found = true;
    state.combo = (now - state.lastFindAt) / 1000 <= COMBO_WINDOW_S ? state.combo + 1 : 1;
    state.lastFindAt = now;
    const gain = 100 * state.combo;
    state.score += gain;
    burst(slot);
    state.floaters.push({ x, y: y - 44, str: '+' + gain, life: 1.15, color: '#ffd166' });
    if (state.hintSlot === slot) state.hintSlot = -1;
    sfx.sndFind(state.combo);
    if (state.scene.diffs.every((d) => d.found)) finishWin(now);
    return 'found';
  }
  if (diff && diff.found) return 'already';
  state.mistakes++;
  state.combo = 0;
  state.timeLeft -= WRONG_PENALTY_S;
  state.shake = 1;
  state.wrongMark = { x, y, until: now + 650 };
  state.floaters.push({ x, y: y - 40, str: '-' + WRONG_PENALTY_S + 's', life: 1.1, color: '#ff5d47' });
  sfx.sndWrong();
  if (state.timeLeft <= 0) finishLose();
  return 'wrong';
}

function useHint(now) {
  if (state.screen !== 'play' || state.paused || state.hintsLeft <= 0) return;
  const open = state.scene.diffs.filter((d) => !d.found);
  if (!open.length) return;
  state.hintsLeft--;
  state.timeLeft -= HINT_COST_S;
  const d = open[Math.floor(Math.random() * open.length)];
  state.hintSlot = d.slot;
  state.hintUntil = now + 2800;
  sfx.sndHint();
  if (state.timeLeft <= 0) finishLose();
}

function panelClick(x, y, now) {
  for (const side of [0, 1]) {
    const px = side === 0 ? PANEL.leftX : PANEL.rightX;
    if (x >= px && x <= px + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      const slot = slotAt(state.scene.def, px, PANEL.y, PANEL.w, PANEL.h, x, y);
      if (slot >= 0) return markSlot(slot, x, y, now);
      return 'ignored';
    }
  }
  return 'ignored';
}

function hitButton(list, x, y) {
  return list.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
}

function onClick(x, y) {
  const now = performance.now();
  sfx.sndClick();
  if (state.help) { state.help = false; return; }
  if (state.screen === 'menu') {
    const card = menuCards().find((c) => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
    if (card && card.scene <= state.unlocked) startScene(card.scene, baseSeed + card.scene * 17 + Math.floor(Math.random() * 900));
    return;
  }
  if (state.screen === 'play') {
    if (state.paused) { state.paused = false; return; }
    const b = hitButton(playButtons(), x, y);
    if (b) {
      if (b.id === 'hint') useHint(now);
      else if (b.id === 'pause') state.paused = true;
      else if (b.id === 'mute') { state.muted = !state.muted; sfx.setMuted(state.muted); }
      else if (b.id === 'menu') state.screen = 'menu';
      return;
    }
    panelClick(x, y, now);
    return;
  }
  const b = hitButton(endButtons(state), x, y);
  if (!b) return;
  if (b.id === 'next') startScene(state.sceneIndex + 1, baseSeed + Math.floor(Math.random() * 900));
  else if (b.id === 'replay' || b.id === 'retry') startScene(state.sceneIndex, state.seed + 101);
  else if (b.id === 'campaign') state.screen = 'campaign';
  else if (b.id === 'restart') { state.stars = [0, 0, 0, 0, 0, 0]; state.unlocked = 0; state.totalScore = 0; saveProgress(); state.screen = 'menu'; }
  else if (b.id === 'menu') state.screen = 'menu';
}

canvas.addEventListener('pointerdown', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * VIEW.w;
  const y = ((ev.clientY - rect.top) / rect.height) * VIEW.h;
  onClick(x, y);
});

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  const k = ev.key.toLowerCase();
  if (k === 'm') { state.muted = !state.muted; sfx.setMuted(state.muted); return; }
  if (k === '?') { state.help = !state.help; return; }
  if (state.screen !== 'play') {
    if (k === 'enter' && state.screen === 'menu') startScene(Math.min(state.unlocked, 5), baseSeed);
    return;
  }
  if (k === 'p') { state.paused = !state.paused; return; }
  if (k === 'escape') { state.screen = 'menu'; return; }
  if (k === 'h') { useHint(now); return; }
  const def = state.scene.def;
  const r = state.reticle;
  if (k === 'tab') { ev.preventDefault(); r.on = true; r.side = 1 - r.side; return; }
  if (k.startsWith('arrow')) {
    ev.preventDefault();
    r.on = true;
    let col = r.slot % def.cols;
    let row = Math.floor(r.slot / def.cols);
    if (k === 'arrowleft') col = Math.max(0, col - 1);
    if (k === 'arrowright') col = Math.min(def.cols - 1, col + 1);
    if (k === 'arrowup') row = Math.max(0, row - 1);
    if (k === 'arrowdown') row = Math.min(def.rows - 1, row + 1);
    r.slot = row * def.cols + col;
    return;
  }
  if (k === 'enter' || k === ' ') {
    ev.preventDefault();
    r.on = true;
    const px = r.side === 0 ? PANEL.leftX : PANEL.rightX;
    const rect = slotRect(def, px, PANEL.y, PANEL.w, PANEL.h, r.slot);
    markSlot(r.slot, rect.cx, rect.shelfY - rect.r * 0.92, now);
  }
});

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.frozen) {
    if (state.screen === 'play' && !state.paused && !state.help) {
      state.timeLeft -= dt;
      const sec = Math.ceil(state.timeLeft);
      if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
        state.lastTickSecond = sec;
        sfx.sndTick();
      }
      if (state.timeLeft <= 0) finishLose();
    }
    state.shake = Math.max(0, state.shake - dt * 3.2);
    for (const p of state.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt * 1.1;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const f of state.floaters) { f.y -= 42 * dt; f.life -= dt; }
    state.floaters = state.floaters.filter((f) => f.life > 0);
  }
  if (state.screen === 'menu') drawMenu(g, state, previews);
  else if (state.screen === 'play') drawPlay(g, state, now);
  else if (state.screen === 'win') drawWin(g, state);
  else if (state.screen === 'lose') drawLose(g, state);
  else if (state.screen === 'campaign') drawCampaign(g, state);
  requestAnimationFrame(frame);
}

// Deterministic poses for the four dossier screenshots.
function pose(name) {
  state.frozen = true;
  if (name === 'menu') {
    state.screen = 'menu';
    state.unlocked = 3;
    state.stars = [3, 2, 2, 0, 0, 0];
    state.totalScore = 3850;
    return;
  }
  if (name === 'cover') {
    startScene(4, baseSeed);
    state.timeLeft = 84;
    state.score = 1450;
    state.combo = 3;
    state.mistakes = 1;
    state.hintsLeft = 2;
    state.scene.diffs.slice(0, 3).forEach((d) => { d.found = true; });
    burst(state.scene.diffs[2].slot);
    state.particles.forEach((p) => { p.x += p.vx * 0.16; p.y += p.vy * 0.16; });
    return;
  }
  if (name === 'hard') {
    startScene(5, baseSeed + 3);
    state.timeLeft = 9;
    state.score = 2300;
    state.combo = 2;
    state.mistakes = 3;
    state.hintsLeft = 1;
    state.scene.diffs.slice(0, 5).forEach((d) => { d.found = true; });
    state.hintSlot = state.scene.diffs[5].slot;
    state.hintUntil = performance.now() + 60000;
    return;
  }
  if (name === 'win') {
    startScene(2, baseSeed);
    state.scene.diffs.forEach((d) => { d.found = true; });
    state.timeLeft = 47;
    state.score = 1750;
    state.mistakes = 1;
    state.hintsLeft = 2;
    state.earnedStars = 3;
    state.screen = 'win';
  }
}

// Headless balance proof: a pilot that clicks the true differences must
// clear every cabinet; a pilot clicking at random must run out of clock.
function selftest() {
  const lines = [];
  let goodWins = 0;
  for (let s = 0; s < SCENES.length; s++) {
    startScene(s, baseSeed + s);
    let now = 1000;
    for (const d of state.scene.diffs.slice()) {
      now += 3000;
      state.timeLeft -= 3;
      markSlot(d.slot, 640, 380, now);
    }
    if (state.screen === 'win') goodWins++;
    lines.push('scene' + (s + 1) + ' good=' + state.screen + ' score=' + state.score);
  }
  let sloppyLosses = 0;
  for (let s = 0; s < SCENES.length; s++) {
    startScene(s, baseSeed + s);
    const rng = makeRng(4242 + s);
    let now = 1000;
    let guard = 0;
    while (state.screen === 'play' && guard++ < 400) {
      now += 2500;
      state.timeLeft -= 2.5;
      if (state.timeLeft <= 0) { finishLose(); break; }
      const slot = Math.floor(rng() * state.scene.def.cols * state.scene.def.rows);
      markSlot(slot, 640, 380, now);
    }
    if (state.screen === 'lose') sloppyLosses++;
    lines.push('scene' + (s + 1) + ' sloppy=' + state.screen + ' mistakes=' + state.mistakes);
  }
  const verdict = 'SELFTEST goodWins=' + goodWins + '/6 sloppyLosses=' + sloppyLosses + '/6';
  lines.push(verdict);
  const el = document.getElementById('selftest');
  if (el) el.textContent = lines.join(' | ');
  document.title = verdict;
  pose('cover');
}

loadProgress();
const shot = params.get('shot');
if (params.get('selftest')) selftest();
else if (shot) pose(shot);
else state.screen = 'menu';
requestAnimationFrame(frame);
