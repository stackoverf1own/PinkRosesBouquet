'use strict';
// Customize the dedication here.
const intro = "Real flowers die. These don't.";
const ending = "Yours, forever.";
const tag = "for you";
const petalCount = 75;
const messageStart = 11.6;
const lettersPerSecond = 10;
const heart = "♥";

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

// function glyph(g, x, y, size, color, opacity = 1, chars = '01abcdefghijklmnopqrstuvwxyz#@%&+*') {
function glyph(g, x, y, size, color, opacity = 1, chars = 'iloveyou') {
  g.globalAlpha = clamp(opacity);
  g.fillStyle = color;
  g.font = 'bold ' + size + 'px monospace';
  g.fillText(chars[Math.floor(rand() * chars.length)], x, y);
  g.globalAlpha = 1
}
// Each petal is a flared surface. Letter rows follow the curling rim.
function rose() {
  const g = layer(300, 230, 4);
  const angles = Array.from({
    length: 8
  }, () => rand() * tau);
  for (let step = 0; step < 16; step++) {
    const k = step < 8 ? step : 15 - step;
    const R = [122, 102, 82, 65, 49, 34, 21, 11][k],
      n = [7, 6, 6, 5, 5, 4, 4, 3][k];
    let offset = angles[k];
    for (let i = 0; i < n; i++) {
      const angle = offset + i * tau / n,
        span = PI / n * 1.32;
      if ((sin(angle) > 0) != (step >= 8)) continue;
      const high = rand() * 6,
        tilt = rand() * 0.18 - .09;

      function point(u, v) {
        let a = angle + u * span + .10 * (1 - v),
          edge = 1 - u * u;
        let r = R * (.81 + .19 * v + .09 * edge + tilt * u + .035 * sin(6 * u + k));
        let y = R * .51 - 52 + r * sin(a) * .48 + u * u * R * .115 + 3 * sin(4 * u + i) - high;
        return [r * cos(a), y + (1 - v) * (12 + R * .19)]
      }
      const rows = Math.ceil(3 + R / 32);
      for (let j = 0; j < rows; j++) {
        const v = j / rows,
          light = .25 + .75 * v;
        g.beginPath();
        for (let m = 0; m <= 40; m++) g.lineTo(...point(m / 20 - 1, v));
        for (let m = 40; m >= 0; m--) g.lineTo(...point(m / 20 - 1, v + 1 / rows));
        g.closePath();
        g.fillStyle = 'rgb(' + Math.floor(23 + light * light * 72 + k * 6) + ',4,39)';
        g.fill();
        const count = Math.ceil(R * span * (.82 + .18 * v) * 2 / 4.25);
        for (let m = 0; m < count; m++) {
          let u = 2 * (m + .5) / count - 1,
            [x, y] = point(u, v + .55 / rows);
          glyph(g, x, y, 6.5, v > .72 && k < 4 ? '#ffbbdf' : '#ff5099', (.58 + rand() * .52) * light * (1 -
            .36 * u * u))
        }
      }
    }
  }
  return g.canvas
}
// Each row: x, y, size, rotation (radians), bloom start (seconds).
const flowers = [
  [17, -258, .66, 0, 8.6],
  [-108, -220, .86, -.24, 3],
  [116, -218, .85, .26, 4.6],
  [-157, -116, .8, -.38, 6],
  [158, -112, .81, .35, 7.4],
  [0, -52, .86, .05, 9.6],
  [0, -152, 1.06, 0, -2]
].map(a => [...a, rose()]);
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
  c.shadowColor = `rgba(255, 239, 222, ${0.6 + 0.3 * glow})`;
  c.shadowBlur = S * (7 + 22 * glow);
  c.drawImage(bow.canvas, -320, -400, 640, 800);
  c.globalAlpha = 1;
  for (let [x, y, size, angle, delay, img] of flowers) {
    let bloom = smooth((t - delay) / 1.45);
    if (!bloom) continue;
    c.save();
    c.translate(x, y + 28 * (1 - bloom));
    c.rotate(angle + .28 * (1 - bloom));
    c.scale(size * bloom ** .85, size * bloom ** .5);
    c.shadowColor = `rgba(255, 56, 132, ${0.65 + 0.28 * glow})`;
    c.shadowBlur = S * (12 + 38 * glow) * zoom;
    c.drawImage(img, -150, -115, 300, 230);
    c.shadowBlur = 0;
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = .18 + .42 * glow;
    c.drawImage(img, -150, -115, 300, 230);
    c.restore()
  }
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
