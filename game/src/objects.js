// Every curiosity on the shelves, drawn with canvas paths at unit size.
// drawObject(ctx, item, cx, cy, r) paints item.type centred on (cx, cy)
// inside a box of half-extent r. item carries its colour, flip, scale,
// pattern flag and an optional accessory dot, which is exactly the set of
// things a difference can change.
const INK = '#2b1d12';
const CREAM = '#fdf6e3';
const BRASS = '#c9973f';

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function ellipse(g, x, y, rx, ry) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
}
function circle(g, x, y, r) { ellipse(g, x, y, r, r); }
function rect(g, x, y, w, h) { g.fillRect(x, y, w, h); }
function tri(g, x1, y1, x2, y2, x3, y3) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill();
}
function line(g, x1, y1, x2, y2, w) {
  g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
function ring(g, x, y, r, w) {
  g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
}

const DRAW = {
  jar(g, c, s) {
    g.fillStyle = shade(c, 0.75); rect(g, -0.34 * s, -0.95 * s, 0.68 * s, 0.22 * s);
    g.fillStyle = 'rgba(220,240,245,0.85)';
    g.beginPath(); g.roundRect(-0.52 * s, -0.72 * s, 1.04 * s, 1.62 * s, 0.18 * s); g.fill();
    g.fillStyle = c; ellipse(g, 0, 0.28 * s, 0.34 * s, 0.44 * s);
    g.fillStyle = shade(c, 1.25); circle(g, -0.12 * s, 0.1 * s, 0.1 * s);
    g.fillStyle = 'rgba(255,255,255,0.55)'; rect(g, -0.4 * s, -0.6 * s, 0.14 * s, 1.3 * s);
  },
  beetle(g, c, s, it) {
    g.strokeStyle = INK;
    for (let i = -1; i <= 1; i++) {
      line(g, -0.3 * s, i * 0.32 * s, -0.85 * s, (i * 0.42 - 0.1) * s, 0.09 * s);
      line(g, 0.3 * s, i * 0.32 * s, 0.85 * s, (i * 0.42 - 0.1) * s, 0.09 * s);
    }
    g.fillStyle = c; ellipse(g, 0, 0.12 * s, 0.48 * s, 0.72 * s);
    g.fillStyle = shade(c, 0.65); ellipse(g, 0, -0.72 * s, 0.3 * s, 0.26 * s);
    g.strokeStyle = INK; line(g, 0, -0.45 * s, 0, 0.8 * s, 0.07 * s);
    if (it.pattern) {
      g.fillStyle = CREAM;
      circle(g, -0.22 * s, 0.05 * s, 0.11 * s); circle(g, 0.24 * s, 0.38 * s, 0.13 * s);
      circle(g, 0.2 * s, -0.18 * s, 0.09 * s); circle(g, -0.18 * s, 0.55 * s, 0.09 * s);
    } else {
      g.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(g, -0.18 * s, -0.05 * s, 0.13 * s, 0.4 * s);
    }
  },
  globe(g, c, s, it) {
    g.fillStyle = shade(c, 0.8);
    tri(g, -0.1 * s, 0.45 * s, 0.1 * s, 0.45 * s, 0.42 * s, 0.95 * s);
    tri(g, -0.1 * s, 0.45 * s, 0.1 * s, 0.45 * s, -0.42 * s, 0.95 * s);
    g.fillStyle = c; circle(g, 0, -0.18 * s, 0.68 * s);
    g.fillStyle = shade(c, 1.45);
    ellipse(g, -0.26 * s, -0.42 * s, 0.3 * s, 0.2 * s);
    ellipse(g, 0.3 * s, 0.02 * s, 0.24 * s, 0.32 * s);
    ellipse(g, -0.05 * s, 0.28 * s, 0.2 * s, 0.13 * s);
    g.strokeStyle = BRASS; ring(g, 0, -0.18 * s, 0.72 * s, 0.06 * s);
    if (it.pattern) { g.strokeStyle = 'rgba(255,255,255,0.6)'; ring(g, 0, -0.18 * s, 0.45 * s, 0.045 * s); }
  },
  key(g, c, s) {
    g.strokeStyle = c; ring(g, -0.42 * s, -0.42 * s, 0.34 * s, 0.17 * s);
    g.strokeStyle = shade(c, 0.85);
    line(g, -0.18 * s, -0.18 * s, 0.72 * s, 0.72 * s, 0.16 * s);
    line(g, 0.42 * s, 0.42 * s, 0.72 * s, 0.2 * s, 0.13 * s);
    line(g, 0.62 * s, 0.62 * s, 0.9 * s, 0.42 * s, 0.13 * s);
    g.fillStyle = CREAM; circle(g, -0.42 * s, -0.42 * s, 0.1 * s);
  },
  mask(g, c, s, it) {
    g.fillStyle = c;
    g.beginPath(); g.ellipse(0, 0, 0.58 * s, 0.82 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = shade(c, 1.3); ellipse(g, 0, -0.5 * s, 0.58 * s, 0.3 * s);
    g.fillStyle = INK;
    ellipse(g, -0.26 * s, -0.22 * s, 0.15 * s, 0.09 * s);
    ellipse(g, 0.26 * s, -0.22 * s, 0.15 * s, 0.09 * s);
    g.strokeStyle = INK; g.lineWidth = 0.08 * s;
    g.beginPath(); g.arc(0, 0.28 * s, 0.3 * s, 0.25, Math.PI - 0.25); g.stroke();
    g.fillStyle = it.pattern ? '#ffd166' : shade(c, 0.6);
    circle(g, 0, -0.62 * s, 0.12 * s);
    circle(g, -0.42 * s, 0.42 * s, 0.08 * s); circle(g, 0.42 * s, 0.42 * s, 0.08 * s);
  },
  clock(g, c, s, it) {
    g.fillStyle = shade(c, 0.7); circle(g, 0, -0.08 * s, 0.78 * s);
    g.fillStyle = CREAM; circle(g, 0, -0.08 * s, 0.64 * s);
    g.fillStyle = INK;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(g, Math.sin(a) * 0.52 * s, -0.08 * s - Math.cos(a) * 0.52 * s, i % 3 ? 0.035 * s : 0.06 * s);
    }
    g.strokeStyle = INK;
    const ha = it.pattern ? 2.4 : 5.2;
    line(g, 0, -0.08 * s, Math.sin(ha) * 0.34 * s, -0.08 * s - Math.cos(ha) * 0.34 * s, 0.09 * s);
    line(g, 0, -0.08 * s, Math.sin(0.9) * 0.5 * s, -0.08 * s - Math.cos(0.9) * 0.5 * s, 0.06 * s);
    g.strokeStyle = c; line(g, 0, 0.62 * s, 0, 0.92 * s, 0.07 * s);
    g.fillStyle = c; circle(g, 0, 0.95 * s, 0.14 * s);
  },
  plant(g, c, s) {
    g.fillStyle = '#b5563c';
    tri(g, -0.48 * s, 0.25 * s, 0.48 * s, 0.25 * s, 0.34 * s, 0.92 * s);
    tri(g, -0.48 * s, 0.25 * s, -0.34 * s, 0.92 * s, 0.34 * s, 0.92 * s);
    g.fillStyle = shade('#b5563c', 0.8); rect(g, -0.56 * s, 0.08 * s, 1.12 * s, 0.2 * s);
    g.fillStyle = c;
    for (let i = -2; i <= 2; i++) {
      g.save(); g.translate(0, 0.1 * s); g.rotate(i * 0.42);
      ellipse(g, 0, -0.5 * s, 0.17 * s, 0.52 * s); g.restore();
    }
    g.fillStyle = shade(c, 1.3); circle(g, 0, -0.55 * s, 0.13 * s);
  },
  gem(g, c, s, it) {
    g.fillStyle = c;
    tri(g, -0.7 * s, -0.35 * s, 0.7 * s, -0.35 * s, 0, 0.9 * s);
    tri(g, -0.7 * s, -0.35 * s, -0.38 * s, -0.78 * s, 0.38 * s, -0.78 * s);
    tri(g, -0.7 * s, -0.35 * s, 0.38 * s, -0.78 * s, 0.7 * s, -0.35 * s);
    g.fillStyle = shade(c, 1.45);
    tri(g, -0.38 * s, -0.78 * s, 0.38 * s, -0.78 * s, 0, -0.35 * s);
    tri(g, -0.35 * s, -0.35 * s, 0.05 * s, -0.35 * s, 0, 0.9 * s);
    g.fillStyle = shade(c, 0.65);
    tri(g, 0.05 * s, -0.35 * s, 0.7 * s, -0.35 * s, 0, 0.9 * s);
    if (it.pattern) { g.fillStyle = 'rgba(255,255,255,0.85)'; circle(g, -0.3 * s, -0.55 * s, 0.09 * s); }
  },
  scroll(g, c, s, it) {
    g.fillStyle = CREAM; rect(g, -0.55 * s, -0.72 * s, 1.1 * s, 1.44 * s);
    g.fillStyle = shade(CREAM, 0.88);
    ellipse(g, 0, -0.72 * s, 0.55 * s, 0.14 * s); ellipse(g, 0, 0.72 * s, 0.55 * s, 0.14 * s);
    g.strokeStyle = 'rgba(90,64,40,0.55)';
    for (let i = 0; i < 4; i++) line(g, -0.38 * s, (-0.4 + i * 0.26) * s, (i === 3 ? 0.1 : 0.38) * s, (-0.4 + i * 0.26) * s, 0.05 * s);
    g.fillStyle = c; rect(g, -0.58 * s, -0.06 * s, 1.16 * s, 0.2 * s);
    if (it.pattern) { g.fillStyle = '#c0392b'; circle(g, 0.3 * s, 0.5 * s, 0.14 * s); }
  },
  telescope(g, c, s) {
    g.save(); g.rotate(-0.6);
    g.fillStyle = c; rect(g, -0.85 * s, -0.2 * s, 1.5 * s, 0.4 * s);
    g.fillStyle = shade(c, 1.3); rect(g, 0.42 * s, -0.26 * s, 0.34 * s, 0.52 * s);
    g.fillStyle = BRASS; rect(g, -0.95 * s, -0.13 * s, 0.16 * s, 0.26 * s);
    rect(g, -0.1 * s, -0.24 * s, 0.12 * s, 0.48 * s);
    g.restore();
    g.strokeStyle = INK;
    line(g, -0.05 * s, 0.28 * s, -0.55 * s, 0.95 * s, 0.09 * s);
    line(g, -0.05 * s, 0.28 * s, 0.45 * s, 0.95 * s, 0.09 * s);
    line(g, -0.05 * s, 0.28 * s, -0.05 * s, 0.95 * s, 0.09 * s);
  },
  shell(g, c, s, it) {
    g.fillStyle = c;
    g.beginPath(); g.moveTo(0, 0.8 * s);
    g.arc(0, 0.8 * s, 1.05 * s, Math.PI * 1.08, Math.PI * 1.92);
    g.closePath(); g.fill();
    g.strokeStyle = shade(c, 0.65);
    for (let i = -3; i <= 3; i++) line(g, 0, 0.78 * s, i * 0.28 * s, -0.62 * s + Math.abs(i) * 0.1 * s, 0.05 * s);
    if (it.pattern) { g.fillStyle = CREAM; circle(g, 0, -0.15 * s, 0.16 * s); }
    g.fillStyle = shade(c, 0.8); ellipse(g, 0, 0.8 * s, 0.3 * s, 0.12 * s);
  },
  egg(g, c, s, it) {
    g.fillStyle = c; ellipse(g, 0, 0.05 * s, 0.52 * s, 0.78 * s);
    if (it.pattern) {
      g.fillStyle = CREAM;
      circle(g, -0.2 * s, -0.3 * s, 0.13 * s); circle(g, 0.24 * s, 0.05 * s, 0.16 * s);
      circle(g, -0.12 * s, 0.42 * s, 0.11 * s);
    } else {
      g.strokeStyle = shade(c, 0.6); g.lineWidth = 0.06 * s;
      g.beginPath();
      g.moveTo(-0.5 * s, -0.05 * s);
      for (let i = 1; i <= 5; i++) g.lineTo((-0.5 + i * 0.2) * s, (i % 2 ? -0.22 : 0.08) * s);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(g, -0.2 * s, -0.35 * s, 0.12 * s, 0.26 * s);
  },
  mushroom(g, c, s, it) {
    g.fillStyle = CREAM;
    g.beginPath(); g.roundRect(-0.22 * s, -0.05 * s, 0.44 * s, 0.95 * s, 0.16 * s); g.fill();
    g.fillStyle = c;
    g.beginPath(); g.arc(0, 0.05 * s, 0.85 * s, Math.PI, 0); g.closePath(); g.fill();
    if (it.pattern) {
      g.fillStyle = CREAM;
      circle(g, -0.4 * s, -0.42 * s, 0.15 * s); circle(g, 0.25 * s, -0.58 * s, 0.18 * s);
      circle(g, 0.55 * s, -0.2 * s, 0.11 * s);
    } else {
      g.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(g, -0.3 * s, -0.5 * s, 0.28 * s, 0.13 * s);
    }
  },
  book(g, c, s, it) {
    const cols = [c, shade(c, 1.35), shade(c, 0.65)];
    for (let i = 0; i < 3; i++) {
      const y = (0.55 - i * 0.42) * s;
      const w = (1.25 - i * 0.16) * s;
      g.fillStyle = cols[i];
      g.beginPath(); g.roundRect(-w / 2, y - 0.2 * s, w, 0.4 * s, 0.05 * s); g.fill();
      g.fillStyle = CREAM; rect(g, -w / 2 + 0.08 * s, y - 0.12 * s, w - 0.16 * s, 0.1 * s);
    }
    if (it.pattern) { g.fillStyle = '#ffd166'; rect(g, -0.08 * s, -0.95 * s, 0.16 * s, 0.5 * s); }
  },
  crown(g, c, s, it) {
    g.fillStyle = c;
    tri(g, -0.8 * s, 0.55 * s, -0.8 * s, -0.45 * s, -0.4 * s, 0.05 * s);
    tri(g, -0.4 * s, 0.05 * s, 0, -0.72 * s, 0.4 * s, 0.05 * s);
    tri(g, 0.4 * s, 0.05 * s, 0.8 * s, -0.45 * s, 0.8 * s, 0.55 * s);
    rect(g, -0.8 * s, 0.45 * s, 1.6 * s, 0.34 * s);
    g.fillStyle = shade(c, 1.25);
    circle(g, -0.8 * s, -0.55 * s, 0.13 * s); circle(g, 0, -0.82 * s, 0.15 * s); circle(g, 0.8 * s, -0.55 * s, 0.13 * s);
    const gems = it.pattern ? ['#ef476f', '#4361ee', '#06d6a0'] : ['#ef476f', '#ef476f', '#ef476f'];
    gems.forEach((gc, i) => { g.fillStyle = gc; circle(g, (-0.45 + i * 0.45) * s, 0.62 * s, 0.11 * s); });
  },
  anchor(g, c, s) {
    g.strokeStyle = c; ring(g, 0, -0.68 * s, 0.2 * s, 0.11 * s);
    line(g, 0, -0.48 * s, 0, 0.78 * s, 0.15 * s);
    line(g, -0.5 * s, -0.28 * s, 0.5 * s, -0.28 * s, 0.13 * s);
    g.lineWidth = 0.15 * s;
    g.beginPath(); g.arc(0, 0.05 * s, 0.72 * s, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.fillStyle = c;
    tri(g, -0.72 * s, 0.28 * s, -0.95 * s, -0.05 * s, -0.45 * s, -0.02 * s);
    tri(g, 0.72 * s, 0.28 * s, 0.95 * s, -0.05 * s, 0.45 * s, -0.02 * s);
  },
  compass(g, c, s, it) {
    g.fillStyle = BRASS; circle(g, 0, 0.05 * s, 0.8 * s);
    g.fillStyle = CREAM; circle(g, 0, 0.05 * s, 0.66 * s);
    g.strokeStyle = shade(BRASS, 0.7); ring(g, 0, -0.85 * s, 0.14 * s, 0.07 * s);
    const a = it.pattern ? 2.2 : -0.7;
    g.fillStyle = '#c0392b';
    tri(g, Math.sin(a) * 0.55 * s, 0.05 * s - Math.cos(a) * 0.55 * s,
      Math.cos(a) * 0.13 * s, 0.05 * s + Math.sin(a) * 0.13 * s,
      -Math.cos(a) * 0.13 * s, 0.05 * s - Math.sin(a) * 0.13 * s);
    g.fillStyle = c;
    tri(g, -Math.sin(a) * 0.55 * s, 0.05 * s + Math.cos(a) * 0.55 * s,
      Math.cos(a) * 0.13 * s, 0.05 * s + Math.sin(a) * 0.13 * s,
      -Math.cos(a) * 0.13 * s, 0.05 * s - Math.sin(a) * 0.13 * s);
    g.fillStyle = INK; circle(g, 0, 0.05 * s, 0.09 * s);
  },
  teapot(g, c, s, it) {
    g.fillStyle = c; ellipse(g, 0, 0.25 * s, 0.62 * s, 0.52 * s);
    tri(g, -0.55 * s, 0.15 * s, -0.98 * s, -0.35 * s, -0.42 * s, -0.28 * s);
    g.strokeStyle = shade(c, 0.75); g.lineWidth = 0.13 * s;
    g.beginPath(); g.arc(0.66 * s, 0.2 * s, 0.3 * s, -1.2, 1.2); g.stroke();
    g.fillStyle = shade(c, 0.75); ellipse(g, 0, -0.28 * s, 0.34 * s, 0.13 * s);
    circle(g, 0, -0.44 * s, 0.12 * s);
    if (it.pattern) {
      g.fillStyle = CREAM;
      circle(g, -0.25 * s, 0.25 * s, 0.11 * s); circle(g, 0.22 * s, 0.45 * s, 0.11 * s);
      circle(g, 0.05 * s, 0.05 * s, 0.09 * s);
    }
    g.fillStyle = shade(c, 0.6); rect(g, -0.4 * s, 0.72 * s, 0.8 * s, 0.1 * s);
  },
  owl(g, c, s, it) {
    g.fillStyle = c; ellipse(g, 0, 0.08 * s, 0.55 * s, 0.78 * s);
    tri(g, -0.5 * s, -0.55 * s, -0.55 * s, -0.95 * s, -0.18 * s, -0.7 * s);
    tri(g, 0.5 * s, -0.55 * s, 0.55 * s, -0.95 * s, 0.18 * s, -0.7 * s);
    g.fillStyle = shade(c, 1.35); ellipse(g, 0, 0.42 * s, 0.36 * s, 0.42 * s);
    g.fillStyle = CREAM;
    circle(g, -0.24 * s, -0.35 * s, 0.2 * s); circle(g, 0.24 * s, -0.35 * s, 0.2 * s);
    g.fillStyle = INK;
    const look = it.pattern ? 0.07 : -0.07;
    circle(g, (-0.24 + look) * s, -0.35 * s, 0.09 * s);
    circle(g, (0.24 + look) * s, -0.35 * s, 0.09 * s);
    g.fillStyle = '#f2a541'; tri(g, -0.1 * s, -0.14 * s, 0.1 * s, -0.14 * s, 0, 0.02 * s);
    g.strokeStyle = shade(c, 0.65);
    line(g, -0.3 * s, 0.85 * s, -0.3 * s, 0.97 * s, 0.07 * s);
    line(g, 0.3 * s, 0.85 * s, 0.3 * s, 0.97 * s, 0.07 * s);
  },
  fish(g, c, s, it) {
    g.fillStyle = c; ellipse(g, -0.08 * s, 0, 0.68 * s, 0.4 * s);
    tri(g, 0.5 * s, 0, 0.95 * s, -0.45 * s, 0.95 * s, 0.45 * s);
    tri(g, -0.05 * s, -0.35 * s, 0.25 * s, -0.72 * s, 0.35 * s, -0.3 * s);
    g.fillStyle = CREAM; circle(g, -0.48 * s, -0.1 * s, 0.13 * s);
    g.fillStyle = INK; circle(g, -0.5 * s, -0.1 * s, 0.07 * s);
    g.strokeStyle = shade(c, 0.6);
    if (it.pattern) {
      line(g, -0.05 * s, -0.36 * s, -0.05 * s, 0.36 * s, 0.09 * s);
      line(g, 0.28 * s, -0.3 * s, 0.28 * s, 0.3 * s, 0.09 * s);
    } else {
      g.lineWidth = 0.06 * s;
      g.beginPath(); g.arc(-0.28 * s, 0, 0.3 * s, -1.1, 1.1); g.stroke();
    }
  },
  crystal(g, c, s, it) {
    const shard = (x, h, w, col) => {
      g.fillStyle = col;
      tri(g, (x - w) * s, 0.85 * s, x * s, (0.85 - h) * s, (x + w) * s, 0.85 * s);
    };
    shard(-0.42, 1.05, 0.26, shade(c, 0.75));
    shard(0.42, 0.85, 0.24, shade(c, 1.2));
    shard(0, 1.6, 0.34, c);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    tri(g, -0.1 * s, 0.85 * s, 0, -0.75 * s, 0.12 * s, 0.85 * s);
    if (it.pattern) { g.fillStyle = '#ffd166'; circle(g, 0, -0.85 * s, 0.1 * s); }
    g.fillStyle = shade(c, 0.5); ellipse(g, 0, 0.88 * s, 0.62 * s, 0.13 * s);
  },
  hourglass(g, c, s, it) {
    g.fillStyle = shade(c, 0.7);
    rect(g, -0.55 * s, -0.95 * s, 1.1 * s, 0.16 * s);
    rect(g, -0.55 * s, 0.79 * s, 1.1 * s, 0.16 * s);
    g.fillStyle = 'rgba(220,240,245,0.8)';
    tri(g, -0.45 * s, -0.79 * s, 0.45 * s, -0.79 * s, 0, 0);
    tri(g, -0.45 * s, 0.79 * s, 0.45 * s, 0.79 * s, 0, 0);
    g.fillStyle = c;
    if (it.pattern) {
      tri(g, -0.3 * s, -0.79 * s, 0.3 * s, -0.79 * s, 0, -0.25 * s);
      ellipse(g, 0, 0.68 * s, 0.22 * s, 0.1 * s);
    } else {
      tri(g, -0.16 * s, -0.79 * s, 0.16 * s, -0.79 * s, 0, -0.5 * s);
      tri(g, -0.38 * s, 0.79 * s, 0.38 * s, 0.79 * s, 0, 0.28 * s);
    }
    g.strokeStyle = shade(c, 0.7);
    line(g, -0.5 * s, -0.79 * s, -0.5 * s, 0.79 * s, 0.09 * s);
    line(g, 0.5 * s, -0.79 * s, 0.5 * s, 0.79 * s, 0.09 * s);
  },
  magnifier(g, c, s) {
    g.strokeStyle = shade(c, 0.75); line(g, 0.32 * s, 0.32 * s, 0.85 * s, 0.85 * s, 0.2 * s);
    g.fillStyle = 'rgba(210,235,245,0.75)'; circle(g, -0.18 * s, -0.18 * s, 0.58 * s);
    g.strokeStyle = c; ring(g, -0.18 * s, -0.18 * s, 0.62 * s, 0.13 * s);
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.09 * s;
    g.beginPath(); g.arc(-0.18 * s, -0.18 * s, 0.42 * s, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
  },
  skull(g, c, s, it) {
    g.fillStyle = CREAM; ellipse(g, 0, -0.18 * s, 0.58 * s, 0.62 * s);
    g.beginPath(); g.roundRect(-0.34 * s, 0.3 * s, 0.68 * s, 0.52 * s, 0.12 * s); g.fill();
    g.fillStyle = INK;
    ellipse(g, -0.26 * s, -0.2 * s, 0.17 * s, 0.21 * s);
    ellipse(g, 0.26 * s, -0.2 * s, 0.17 * s, 0.21 * s);
    tri(g, -0.1 * s, 0.18 * s, 0.1 * s, 0.18 * s, 0, -0.05 * s);
    g.strokeStyle = 'rgba(43,29,18,0.6)';
    for (let i = -1; i <= 1; i++) line(g, i * 0.18 * s, 0.48 * s, i * 0.18 * s, 0.78 * s, 0.05 * s);
    if (it.pattern) { g.fillStyle = c; circle(g, 0, -0.62 * s, 0.13 * s); }
  },
};

export const OBJECT_TYPES = Object.keys(DRAW);

export function drawObject(g, item, cx, cy, r) {
  if (!item || item.gone) return;
  const fn = DRAW[item.type];
  if (!fn) return;
  g.save();
  g.translate(cx + (item.dx || 0) * r, cy + (item.dy || 0) * r);
  if (item.flip) g.scale(-1, 1);
  if (item.tilt) g.rotate(item.tilt);
  const s = r * (item.scale || 1);
  // soft contact shadow so objects sit on the shelf, not float
  g.fillStyle = 'rgba(0,0,0,0.18)';
  ellipse(g, 0, 0.92 * s, 0.62 * s, 0.13 * s);
  fn(g, item.color, s, item);
  if (item.star) {
    g.fillStyle = '#ffd166';
    g.save(); g.translate(0.62 * s, -0.78 * s); g.rotate(0.4);
    for (let i = 0; i < 5; i++) {
      g.rotate((Math.PI * 2) / 5);
      tri(g, 0, -0.22 * s, 0.07 * s, 0, -0.07 * s, 0);
    }
    g.restore();
  }
  g.restore();
}
