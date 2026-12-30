'use strict';
// Customize the dedication here.
const intro = "Real flowers die. These don't.";
const ending = "Yours, forever.";
const tag = "for you";
const petalCount = 75;
const messageStart = 11.6;
const lettersPerSecond = 10;
const heart = "♥";

const bloomDuration = 2.65; // seconds per flower
const characters = 'iloveyou';
const leafSize = 1; // Try 0.85 for a more compact outline.

// A fixed seed keeps the ASCII textures identical across replays.
const canvas = document.querySelector('canvas'),
  c = canvas.getContext('2d');
const {
  sin,
  cos,
  PI,
  pow
} = Math, tau = 2 * PI;
let seed = 371;

function rand() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647
}
const clamp = x => Math.max(0, Math.min(1, x));

function smooth(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x)
}

function layer(w, h, d = 2) {
  const a = document.createElement('canvas');
  a.width = w * d;
  a.height = h * d;
  const g = a.getContext('2d');
  g.scale(d, d);
  g.translate(w / 2, h / 2);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  return g
}

function glyph(g, x, y, size, color, opacity = 1, chars = characters) {
  g.globalAlpha = clamp(opacity);
  g.fillStyle = color;
  g.font = 'bold ' + size + 'px monospace';
  g.fillText(chars[Math.floor(rand() * chars.length)], x, y);
  g.globalAlpha = 1
}
// Precompute the closed and open surfaces. Each letter belongs to one
// point on a petal throughout the animation, including on replay.
function buildRose() {
  const petals = [];
  const angles = Array.from({ length: 8 }, () => rand() * tau);
  for (let step = 0; step < 16; step++) {
    const k = step < 8 ? step : 15 - step;
    const R = [122, 102, 82, 65, 49, 34, 21, 11][k];
    const n = [7, 6, 6, 5, 5, 4, 4, 3][k];
    for (let i = 0; i < n; i++) {
      const angle = angles[k] + i * tau / n;
      if ((sin(angle) > 0) !== (step >= 8)) continue;
      const span = PI / n * 1.32;
      const high = rand() * 6, tilt = rand() * .18 - .09;
      const delay = k * .061 + rand() * .09;
      const rows = Math.ceil(3 + R / 28);
      const bands = [];

      // u runs across the petal. v runs from its base to its curling lip.
      function point(u, v) {
        const edge = 1 - u * u;
        const a = angle + u * span + .10 * (1 - v);
        const r = R * (.81 + .19 * v + .09 * edge + tilt * u + .035 * sin(6 * u + k));
        const openX = r * cos(a);
        const openY = R * .51 - 52 + r * sin(a) * .48 + u * u * R * .115 +
          3 * sin(4 * u + i) - high + (1 - v) * (12 + R * .19);
        const budAngle = a + .78 * v;
        const budRadius = (39 - 4.5 * k) * (.35 + .68 * sin(PI * v));
        const x = budRadius * cos(budAngle);
        const y = 62 - v * (89 + k * 3 + high + 16 * edge) +
          budRadius * sin(budAngle) * .29;
        return { x, y, dx: openX - x, dy: openY - y, curl: R * .24 * v * v };
      }

      for (let j = 0; j < rows; j++) {
        const v = j / rows, light = .25 + .75 * v;
        const shape = [], letters = [];
        for (let m = 0; m <= 16; m++) shape.push(point(m / 8 - 1, v));
        for (let m = 16; m >= 0; m--) shape.push(point(m / 8 - 1, v + 1 / rows));
        const count = Math.ceil(R * span * (.82 + .18 * v) * 2 / 4.25);
        for (let m = 0; m < count; m++) {
          const u = 2 * (m + .5) / count - 1;
          const p = point(u, v + .55 / rows);
          p.opacity = clamp((.58 + rand() * .52) * light * (1 - .36 * u * u));
          p.char = characters[Math.floor(rand() * characters.length)];
          letters.push(p);
        }
        bands.push({
          shape, letters,
          shadow: 'rgb(' + Math.floor(23 + light * light * 72 + k * 6) + ',4,39)',
          color: v > .72 && k < 4 ? '#ffbbdf' : '#ff5099'
        });
      }
      petals.push({ delay, bands });
    }
  }
  return petals;
}

// Back petals are drawn first. Outer layers peel away before the inner spiral.
function bloomFrame(flower, progress) {
  const frame = Math.round(progress * 90);
  if (flower.last === frame) return flower.g.canvas;
  flower.last = frame;
  const g = flower.g;
  g.clearRect(-150, -115, 300, 230);
  g.font = 'bold 6.5px monospace';
  for (const petal of flower.petals) {
    const open = smooth((frame / 90 - petal.delay) / .42);
    const bend = sin(PI * open);
    for (const band of petal.bands) {
      g.globalAlpha = 1;
      g.beginPath();
      for (const p of band.shape) {
        g.lineTo(p.x + p.dx * open, p.y + p.dy * open - p.curl * bend);
      }
      g.closePath();
      g.fillStyle = band.shadow;
      g.fill();
      g.fillStyle = band.color;
      for (const p of band.letters) {
        g.globalAlpha = p.opacity * (.66 + .34 * open);
        g.fillText(p.char, p.x + p.dx * open, p.y + p.dy * open - p.curl * bend);
      }
    }
  }
  g.globalAlpha = 1;
  return g.canvas;
}

// x, y, fixed size, angle in radians, opening time in seconds
const flowers = [
  [17, -252, .66, 0, 8.05],
  [-108, -216, .84, -.24, 2.35],
  [116, -214, .83, .26, 3.65],
  [-157, -116, .78, -.38, 4.85],
  [158, -112, .79, .35, 6.05],
  [0, -52, .86, .05, 8.85],
  [0, -152, 1.06, 0, 0]
].map(([x, y, size, angle, delay]) => ({
  x, y, size, angle, delay, petals: buildRose(), last: -1,
  g: layer(300, 230, delay === 0 ? 4 : 2)
}));

// Build the greenery and ribbon once and reuse them on every frame.
const base = layer(640, 800),
  bow = layer(640, 800);
for (let i = 0; i < 54; i++) {
  let a = i * 2.4,
    r = 175 + rand() * 58,
    x = r * cos(a),
    y = -126 + .72 * r * sin(a);
  for (let j = 0; j < 102; j++) {
    let t = j / 101;
    glyph(base, x * t + 5 * rand(), 158 + (y - 158) * t, 5, '#60ac86', .25 + rand() * .46)
  }
  for (let j = 0; j < 76; j++) {
    let b = rand() * tau,
      l = rand() ** .5;
    glyph(base, x + 14 * cos(b) * l, y + 17 * sin(b) * l, 5, '#54bb93', rand() * .75)
  }
}
// Fine mesh wrap and gathered stems.
for (let i = 0; i < 115; i++) {
  let u = rand() * 2 - 1;
  for (let j = 0; j < 95; j++) {
    let t = j / 95;
    glyph(base, u * (18 + 185 * t ** 1.18) + rand() * 3, 159 - 245 * t + 65 * t * u * u, 4.3, '#fee3d4',
      rand() * .53)
    if (j < 60) glyph(base, u * (17 + j * .86) + rand() * 2, 160 + j * 3 - u * u * 9, 4.6, '#f5dbc8',
      rand() * .51)
  }
}

// A small calyx cradles each closed bud. Fade it as the petals spread.
const calyx = layer(130, 280);
for (let j = 0; j < 66; j++) {
  const y = 60 + j * 3;
  for (let k = -1; k <= 1; k++) {
    glyph(calyx, k * 3 + 2 * sin(j * .08), y - 120, 5,
      k === 1 ? '#93dea6' : '#319869', .9 * (1 - smooth((j - 29) / 35)));
  }
}
for (let side of [-1, 1]) {
  leaf(calyx, 0, -54, side * 38, -105, 6, side * 8);
  leaf(calyx, 0, -54, side * 17, -87, 5, side * 3);
}

// Two leaf layers keep the outline readable without covering flower centers.
const backLeaves = layer(640, 800);
const frontLeaves = layer(640, 800);

function leaf(g, x, y, tipX, tipY, width, bend) {
  const dx = (tipX - x) * leafSize, dy = (tipY - y) * leafSize;
  const length = Math.hypot(dx, dy);
  function point(t, u) {
    const arc = sin(PI * t);
    const offset = arc * bend + u * width * leafSize * arc ** .83 *
      (1 + .055 * sin(t * 58));
    return [x + dx * t - offset * dy / length, y + dy * t + offset * dx / length];
  }
  g.beginPath();
  for (let i = 0; i <= 48; i++) g.lineTo(...point(i / 48, -1));
  for (let i = 48; i >= 0; i--) g.lineTo(...point(i / 48, 1));
  g.closePath();
  g.fillStyle = '#06281f';
  g.fill();
  for (let i = 0; i < length / 3; i++) {
    const t = i * 3 / length;
    const columns = Math.ceil(width * leafSize * sin(PI * t) / 3);
    for (let j = -columns; j <= columns; j++) {
      const u = j / Math.max(1, columns);
      const vein = j === 0 || Math.abs(sin((t - .14 * Math.abs(u)) * PI * 6)) < .15;
      const color = vein ? '#9ce6a7' : u < 0 ? '#44c68d' : '#21936f';
      glyph(g, ...point(t, u), 5, color, .55 + rand() * .43);
    }
  }
}

for (const side of [-1, 1]) {
  const pair = (g, x, y, tx, ty, width, curve) =>
    leaf(g, side * x, y, side * tx, ty + side * 5, width, side * curve);
  pair(backLeaves, 52, -194, 96, -322, 23, -10);
  pair(backLeaves, 125, -139, 215, -275, 26, 8);
  pair(backLeaves, 173, -84, 282, -198, 29, -5);
  pair(backLeaves, 128, 12, 286, -58, 31, 13);
  pair(frontLeaves, 70, 58, 178, -49, 23, -2);
  pair(frontLeaves, 34, 97, 164, 33, 19, 5);
}

function strip(count, width, path) {
  for (let j = 0; j < count; j++)
    for (let i = 0; i < width; i++) {
      let u = i / (width - 1),
        t = j / count;
      glyph(bow, ...path(t, u - .5), 4.4, '#fff1dd', .35 + rand() * .55 + .21 * cos(u * 9 + t * 4))
    }
}
for (let s of [-1, 1]) {
  strip(135, 12, (t, u) => [s * (10 + 117 * sin(t * PI) + u * 18 * sin(t * PI)), 158 - 14 * sin(t * PI) +
    26 * sin(t * tau) + u * 19 + s * 5 * t
  ]);
  strip(96, 13, (t, u) => [s * (9 + 91 * t - 35 * t * t + u * 24), 158 + 192 * t + u * 7 + s * 4 * t])
}
strip(19, 19, (t, u) => [u * 41, 140 + t * 36 + u * u * 7]);
bow.strokeStyle = '#e6cfcb';
bow.beginPath();
bow.moveTo(14, 161);
bow.quadraticCurveTo(47, 226, 82, 234);
bow.stroke();
bow.translate(77, 232);
bow.rotate(.43);
bow.fillStyle = '#110810';
bow.beginPath();
bow.roundRect(-6, -23, 121, 46, 5);
bow.fill();
bow.stroke();
bow.strokeRect(-2, -19, 113, 38);
bow.beginPath();
bow.arc(9, 0, 3, 0, tau);
bow.stroke();
bow.font = '14px monospace';
bow.fillStyle = '#ffe6e3';
bow.fillText(tag, 62, 0, 90);
const petal = layer(34, 32);
for (let j = 0; j < 135; j++) {
  const a = rand() * tau,
    r = rand() ** .5;
  glyph(petal, 13 * r * cos(a), 8 * r * sin(a) + 4 * cos(a) ** 2, 3.7, '#ff6399', rand())
}
const drift = Array.from({
  length: petalCount
}, () => [rand() - .5, rand(), rand(), rand() * tau]);

function resize() {
  let d = Math.min(2, devicePixelRatio);
  canvas.width = innerWidth * d;
  canvas.height = canvas.clientHeight * d
}
resize();
onresize = resize;
let start;

function replay() {
  start = performance.now()
}
canvas.onclick = document.querySelector('button').onclick = replay;
// Browser playback and offline video export share the same drawing code.
function drawAt(t) {
  const w = canvas.width,
    h = canvas.height,
    S = Math.min(w / 632, h / 860);
  let zoom = 1 + 1.55 * (1 - smooth((t - .45) / 2.1)),
    glow = smooth((t - 11) / 2) * (1 + 0.18 * Math.sin(t * 2.5));
  c.setTransform(S, 0, 0, S, w / 2, h / 2);
  let bg = c.createRadialGradient(0, -135, 20, 0, -135, 540);
  bg.addColorStop(0, `rgb(${72 + 65 * glow}, 12, ${38 + 35 * glow})`);
  bg.addColorStop(.53, '#200714');
  bg.addColorStop(1, '#030103');
  c.fillStyle = bg;
  c.fillRect(-w / S, -h / S, 2 * w / S, 2 * h / S);

  function petals(front) {
    for (let [x, y, z, a] of drift) {
      if ((z > .78) != front) continue;
      c.save();
      c.translate(x * w / S + 53 * sin(t * .54 + a), ((y + t * (.038 + .062 * z)) % 1 - .5) * (h / S + 80));
      c.rotate(a + t * z);
      c.scale(.16 + z * z * .84, (.16 + z * z * .84) * cos(a + 1.6 * t));
      c.globalAlpha = front ? .92 : .56;
      c.drawImage(petal.canvas, -17, -16, 34, 32);
      c.restore()
    }
  }
  petals(false);
  c.save();
  c.scale(zoom, zoom);
  c.translate(0, 170 * (zoom - 1) / 1.55 + 3 * sin(t * 1.4));
  c.globalAlpha = smooth((t - .6) / 1.45);
  c.drawImage(base.canvas, -320, -400, 640, 800);
  c.drawImage(backLeaves.canvas, -320, -400, 640, 800);
  c.shadowColor = `rgba(255, 239, 222, ${0.6 + 0.3 * glow})`;
  c.shadowBlur = S * (7 + 22 * glow);
  c.drawImage(bow.canvas, -320, -400, 640, 800);
  c.globalAlpha = 1;
  c.shadowBlur = 0;
  for (const flower of flowers) {
    const { x, y, size, angle, delay } = flower;
    const age = t - delay;
    if (age < -.38) continue;
    const visibility = delay === 0 ? 1 : smooth((age + .38) / .38);
    const img = bloomFrame(flower, clamp(age / bloomDuration));
    c.save();
    c.globalAlpha = visibility;
    c.translate(x, y);
    c.rotate(angle);
    // The mount stays fixed. Only the individual petal surfaces change.
    c.scale(size, size);
    c.globalAlpha = visibility * (1 - smooth(age / (bloomDuration * .52)));
    if (c.globalAlpha > 0) c.drawImage(calyx.canvas, -65, -20, 130, 280);
    c.globalAlpha = visibility;
    c.shadowColor = `rgba(255, 56, 132, ${0.65 + 0.28 * glow})`;
    c.shadowBlur = S * (12 + 38 * glow) * zoom;
    c.drawImage(img, -150, -115, 300, 230);
    c.shadowBlur = 0;
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = visibility * (.18 + .42 * glow);
    c.drawImage(img, -150, -115, 300, 230);
    c.restore()
  }
  c.globalAlpha = smooth((t - .75) / 1.45);
  c.drawImage(frontLeaves.canvas, -320, -400, 640, 800);
  c.restore();
  petals(true);
  c.textAlign = 'center';
  c.font = '18px monospace';
  c.fillStyle = '#ffe1ec';
  c.globalAlpha = smooth((t - 1.65) / .8) * (1 - smooth((t - 4.8) / 1));
  c.fillText(intro, 0, -360, 580);
  c.globalAlpha = 1;
  if (t > messageStart && ending) {
    const chars = Array.from(ending);
    const n = Math.floor((t - messageStart) * lettersPerSecond);
    const width = Math.min(540, c.measureText(ending).width);
    c.fillText(chars.slice(0, n).join(""), -7, 394, 540);
    if (n > chars.length) {
      c.fillStyle = '#ff4687';
      c.fillText(heart, Math.round(width / 2) + 10, 394);
    }
  }
}

function frame(now) {
  drawAt(Math.max(0, (now - start) / 1000));
  requestAnimationFrame(frame);
}

// Only tools/export_reel.py sets this flag, before loading the page.
if (!window.bouquetExport) {
  replay();
  requestAnimationFrame(frame);
}
