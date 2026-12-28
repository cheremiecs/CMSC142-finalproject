const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const playground = document.getElementById('playground');
const tv = document.getElementById('tv');

const COLS = 40;
const ROWS = 35;
const SAMPLE = 6;
const OUTLINE = '.:+*%#@';
const SHADE = '[]:+*%01';

function shape(ctx, shade, path) {
  ctx.beginPath();
  path(ctx);
  ctx.fillStyle = `rgb(0, ${shade}, 0)`;
  ctx.fill();
  ctx.stroke();
}

function polygon(...points) {
  return ctx => {
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
  };
}

function ellipse(x, y, rx, ry, tilt = 0) {
  return ctx => ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
}

function drawToilet(ctx) {
  shape(ctx, 110, polygon([8, 18], [13, 56], [34, 62], [48, 54], [47, 12]));
  shape(ctx, 0, polygon([4, 10], [38, 3], [51, 6], [51, 13], [14, 20], [4, 17]));
  shape(ctx, 0, ellipse(50, 36, 16, 27, 0.08));
  shape(ctx, 90, c => {
    c.moveTo(33, 68);
    c.bezierCurveTo(35, 84, 46, 88, 49, 95);
    c.lineTo(45, 110);
    c.lineTo(82, 110);
    c.lineTo(79, 95);
    c.bezierCurveTo(84, 88, 93, 82, 95, 68);
    c.closePath();
  });
  shape(ctx, 0, ellipse(64, 67, 32, 12));
  shape(ctx, 170, ellipse(64, 67, 22, 6.5));
  shape(ctx, 0, ellipse(83, 16, 6, 6));
  shape(ctx, 0, ellipse(94, 30, 4, 4));
  shape(ctx, 0, ellipse(76, 33, 3, 3));
}

function drawPaper(ctx) {
  shape(ctx, 70, c => {
    c.moveTo(26, 18);
    c.lineTo(78, 18);
    c.ellipse(78, 42, 13, 24, 0, -Math.PI / 2, Math.PI / 2);
    c.lineTo(26, 66);
    c.closePath();
  });
  shape(ctx, 0, polygon([36, 56], [91, 44], [91, 104], [84, 100], [76, 106], [66, 101], [56, 107], [46, 102], [36, 107]));
  shape(ctx, 0, ellipse(26, 42, 13, 24));
  shape(ctx, 190, ellipse(26, 42, 5, 9));
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(38, 82);
  ctx.lineTo(90, 78);
  ctx.stroke();
}

function makeCatAscii(grid, width) {
  const height = width * 1.15;
  const cellW = width / COLS;
  const cellH = height / ROWS;
  const dpr = window.devicePixelRatio || 1;
  const output = document.createElement('canvas');
  output.width = width * dpr;
  output.height = height * dpr;
  output.style.width = width + 'px';
  output.style.height = height + 'px';
  const text = output.getContext('2d');
  text.scale(dpr, dpr);
  text.font = `bold ${cellH * 1.35}px "Courier New", monospace`;
  text.textAlign = 'center';
  text.textBaseline = 'middle';
  grid.forEach((line, row) => {
    [...line].forEach((digit, col) => {
      const level = Number(digit) / 8;
      let char = '';
      if (level >= 0.5) {
        char = OUTLINE[Math.min(OUTLINE.length - 1, Math.floor((level - 0.5) * 2 * OUTLINE.length) + 1)];
        text.fillStyle = '#f6dfca';
      } else if (level >= 0.13 && Math.random() < level * 1.6) {
        char = SHADE[Math.floor(Math.random() * SHADE.length)];
        text.fillStyle = '#f0793a';
      }
      if (char) text.fillText(char, (col + 0.5) * cellW, (row + 0.5) * cellH);
    });
  });
  return output;
}

function makeAscii(draw, width) {
  const picture = document.createElement('canvas');
  picture.width = COLS * SAMPLE;
  picture.height = ROWS * SAMPLE;
  const pen = picture.getContext('2d', { willReadFrequently: true });
  pen.scale(picture.width / 100, picture.height / 115);
  pen.strokeStyle = 'rgb(255, 0, 0)';
  pen.lineWidth = 1.7;
  pen.lineJoin = 'round';
  draw(pen);
  const pixels = pen.getImageData(0, 0, picture.width, picture.height).data;

  const height = width * 1.15;
  const cellW = width / COLS;
  const cellH = height / ROWS;
  const dpr = window.devicePixelRatio || 1;
  const output = document.createElement('canvas');
  output.width = width * dpr;
  output.height = height * dpr;
  output.style.width = width + 'px';
  output.style.height = height + 'px';
  const text = output.getContext('2d');
  text.scale(dpr, dpr);
  text.font = `bold ${cellH * 1.35}px "Courier New", monospace`;
  text.textAlign = 'center';
  text.textBaseline = 'middle';

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      let red = 0;
      let green = 0;
      for (let y = 0; y < SAMPLE; y++) {
        for (let x = 0; x < SAMPLE; x++) {
          const i = ((row * SAMPLE + y) * picture.width + col * SAMPLE + x) * 4;
          red += pixels[i];
          green += pixels[i + 1];
        }
      }
      const outline = red / (SAMPLE * SAMPLE * 255);
      const shade = green / (SAMPLE * SAMPLE * 255);
      let char = '';
      if (outline > 0.16) {
        char = OUTLINE[Math.min(OUTLINE.length - 1, Math.floor(outline * 1.8 * OUTLINE.length))];
        text.fillStyle = '#f6dfca';
      } else if (Math.random() < shade) {
        char = SHADE[Math.floor(Math.random() * SHADE.length)];
        text.fillStyle = '#f0793a';
      }
      if (char) text.fillText(char, (col + 0.5) * cellW, (row + 0.5) * cellH);
    }
  }
  return output;
}

const LANDSCAPE = [
  [drawToilet, 0.12, 0.25], [drawPaper, 0.27, 0.12], [drawToilet, 0.42, 0.08],
  [drawPaper, 0.61, 0.07], [drawToilet, 0.93, 0.42], [drawPaper, 0.06, 0.52],
  [drawToilet, 0.92, 0.80], [drawPaper, 0.78, 0.93], [drawToilet, 0.40, 0.94],
];
const PORTRAIT = [
  [drawToilet, 0.20, 0.10], [drawPaper, 0.55, 0.21], [drawToilet, 0.85, 0.24],
  [drawPaper, 0.16, 0.27], [drawToilet, 0.80, 0.76], [drawPaper, 0.45, 0.75],
  [drawToilet, 0.18, 0.78], [drawPaper, 0.82, 0.92],
];

const aboutPlayground = document.getElementById('about-playground');
const ABOUT_LANDSCAPE = [[0.064, 0.181], [0.906, 0.183], [0.187, 0.459], [0.805, 0.513], [0.101, 0.771], [0.903, 0.860]];
const ABOUT_PORTRAIT = [[0.12, 0.05], [0.88, 0.22], [0.10, 0.45], [0.90, 0.65], [0.15, 0.80], [0.85, 0.96]];

let items = [];
let aboutItems = [];
let itemW = 0;
let itemH = 0;

function buildPlayground() {
  itemW = Math.max(92, Math.min(190, Math.min(innerWidth * 0.15, innerHeight * 0.26)));
  itemH = itemW * 1.15;
  playground.replaceChildren();
  items = (innerWidth > innerHeight ? LANDSCAPE : PORTRAIT).map(([draw, fx, fy], i) => {
    const el = document.createElement('div');
    el.className = 'ascii';
    el.append(makeAscii(draw, itemW));
    playground.append(el);
    const item = { el, x: fx * innerWidth, y: fy * innerHeight, vx: 0, vy: 0, tilt: (i % 3 - 1) * 6, phase: i * 1.7, held: false };
    addDragging(item);
    return item;
  });

  aboutPlayground.replaceChildren();
  const area = aboutPlayground.getBoundingClientRect();
  aboutItems = (innerWidth > innerHeight ? ABOUT_LANDSCAPE : ABOUT_PORTRAIT).map(([fx, fy], i) => {
    const el = document.createElement('div');
    el.className = 'ascii';
    el.append(makeCatAscii(CAT_ASCII.nerd, itemW));
    aboutPlayground.append(el);
    const item = { el, x: fx * area.width, y: fy * area.height, vx: 0, vy: 0, tilt: (i % 3 - 1) * 6, phase: i * 1.3, held: false, about: true };
    addDragging(item);
    return item;
  });
}

function addDragging(item) {
  const { el } = item;
  let lastX, lastY, lastTime;

  el.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    el.setPointerCapture(e.pointerId);
    item.held = true;
    item.vx = item.vy = 0;
    el.classList.add('held');
    [lastX, lastY, lastTime] = [e.clientX, e.clientY, e.timeStamp];
  });

  el.addEventListener('pointermove', e => {
    if (!item.held) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const frames = Math.max(1, (e.timeStamp - lastTime) / 16.7);
    item.x += dx;
    item.y += dy;
    item.vx = (item.vx + dx / frames) / 2;
    item.vy = (item.vy + dy / frames) / 2;
    [lastX, lastY, lastTime] = [e.clientX, e.clientY, e.timeStamp];
  });

  const release = e => {
    if (!item.held) return;
    item.held = false;
    el.classList.remove('held');
    if (reducedMotion || e.timeStamp - lastTime > 80) item.vx = item.vy = 0;
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', e => { release(e); item.vx = item.vy = 0; });
}

function slideOutFromTv(item, box, step) {
  const { x, y } = item;
  if (x < box.left || x > box.right || y < box.top || y > box.bottom) return;
  const exits = [
    [x - box.left, -1, 0, box.left > 0],
    [box.right - x, 1, 0, box.right < innerWidth],
    [y - box.top, 0, -1, box.top > 0],
    [box.bottom - y, 0, 1, box.bottom < innerHeight],
  ].filter(exit => exit[3]).sort((a, b) => a[0] - b[0]);
  if (!exits.length) return;
  item.x += exits[0][1] * 5 * step;
  item.y += exits[0][2] * 5 * step;
}

let previous = performance.now();
function animate(now) {
  const step = Math.min(3, (now - previous) / 16.7);
  previous = now;
  const warping = document.body.classList.contains('warp');
  const tvRect = tv.getBoundingClientRect();
  const heroTop = playground.getBoundingClientRect().top;
  const tvBox = { left: tvRect.left, right: tvRect.right, top: tvRect.top - heroTop, bottom: tvRect.bottom - heroTop };

  for (const item of [...items, ...aboutItems]) {
    const width = item.about ? aboutPlayground.clientWidth : innerWidth;
    const height = item.about ? aboutPlayground.clientHeight : innerHeight;
    if (!item.held && !(warping && !item.about)) {
      item.x += item.vx * step;
      item.y += item.vy * step;
      const friction = Math.pow(0.95, step);
      item.vx *= friction;
      item.vy *= friction;
      if (item.x < 0) { item.x = 0; item.vx = Math.abs(item.vx) * 0.7; }
      if (item.x > width) { item.x = width; item.vx = -Math.abs(item.vx) * 0.7; }
      if (item.y < 0) { item.y = 0; item.vy = Math.abs(item.vy) * 0.7; }
      if (item.y > height) { item.y = height; item.vy = -Math.abs(item.vy) * 0.7; }
      if (!item.about && Math.hypot(item.vx, item.vy) < 1) slideOutFromTv(item, tvBox, step);
    }
    const bob = item.held || reducedMotion ? 0 : Math.sin(now / 900 + item.phase) * 5;
    item.el.style.transform =
      `translate(${item.x - itemW / 2}px, ${item.y - itemH / 2 + bob}px) rotate(${item.tilt}deg)`;
  }
  requestAnimationFrame(animate);
}

let resizeTimer;
let builtW = innerWidth;
let builtH = innerHeight;
addEventListener('resize', () => {
  if (innerWidth === builtW && Math.abs(innerHeight - builtH) < 120) return;
  [builtW, builtH] = [innerWidth, innerHeight];
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildPlayground, 200);
});
buildPlayground();
requestAnimationFrame(animate);

document.querySelectorAll('.sticker').forEach(sticker => {
  let clicks = 0;
  sticker.setAttribute('aria-pressed', 'true');

  sticker.addEventListener('click', () => {
    clicks = (clicks + 1) % 3;
    const peeled = clicks === 2;
    sticker.classList.toggle('off', peeled);
    sticker.setAttribute('aria-pressed', String(!peeled));
    if (peeled) return;

    sticker.classList.remove('jolt');
    void sticker.offsetWidth;
    sticker.classList.add('jolt');
    if (clicks === 1) {
      const plus = document.createElement('span');
      plus.className = 'pop';
      plus.textContent = '+';
      plus.addEventListener('animationend', () => plus.remove());
      sticker.append(plus);
    }
  });
});

document.getElementById('start').addEventListener('click', e => {
  if (reducedMotion || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const url = e.currentTarget.href;
  document.body.classList.add('warp');
  setTimeout(() => { location.href = url; }, 950);
});

addEventListener('pageshow', () => document.body.classList.remove('warp'));
