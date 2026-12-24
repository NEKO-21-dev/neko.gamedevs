// Moves the player around the map and draws everything.
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hint = document.getElementById('hint');

const TILE = 48;     // size of one square
const SPEED = 210;   // walking speed, in pixels per second
const RADIUS = 15;   // player size

const player = { x: 0, y: 0, color: '#ff8c42' };
MAP.forEach((row, r) => {
  const c = row.indexOf('S');
  if (c >= 0) { player.x = (c + 0.5) * TILE; player.y = (r + 0.5) * TILE; }
});

let width, height;
function resize() {
  const dpr = window.devicePixelRatio || 1;
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize);
resize();

// --- Controls ---
const KEYS = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};
const held = new Set();
let drag = null; // where the finger went down, and where it is now

addEventListener('keydown', e => { if (KEYS[e.code]) { held.add(e.code); e.preventDefault(); } });
addEventListener('keyup', e => held.delete(e.code));
addEventListener('blur', () => { held.clear(); drag = null; });

canvas.addEventListener('pointerdown', e => {
  if (drag) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointermove', e => {
  if (drag && drag.id === e.pointerId) { drag.x = e.clientX; drag.y = e.clientY; }
});
for (const type of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(type, e => { if (drag && drag.id === e.pointerId) drag = null; });
}

function direction() {
  let x = 0, y = 0;
  for (const code of held) { x += KEYS[code][0]; y += KEYS[code][1]; }
  if (drag) {
    const dx = drag.x - drag.x0, dy = drag.y - drag.y0;
    if (Math.hypot(dx, dy) > 10) { x = dx; y = dy; }
  }
  const length = Math.hypot(x, y);
  return length ? [x / length, y / length] : [0, 0];
}

// --- Walking ---
function blocked(x, y) {
  for (const px of [x - RADIUS, x + RADIUS]) {
    for (const py of [y - RADIUS, y + RADIUS]) {
      const square = MAP[Math.floor(py / TILE)]?.[Math.floor(px / TILE)];
      if (!square || SOLID.includes(square)) return true;
    }
  }
  return false;
}

function update(dt) {
  const [dx, dy] = direction();
  if (!dx && !dy) return;
  hint.hidden = true;
  const nx = player.x + dx * SPEED * dt;
  const ny = player.y + dy * SPEED * dt;
  if (!blocked(nx, player.y)) player.x = nx; // checked separately, so you slide along walls
  if (!blocked(player.x, ny)) player.y = ny;
}

// --- Drawing ---
function camera(pos, view, world) {
  return world <= view ? (world - view) / 2 : Math.max(0, Math.min(pos - view / 2, world - view));
}

function draw() {
  ctx.fillStyle = '#1c2b1e';
  ctx.fillRect(0, 0, width, height);
  const camX = Math.round(camera(player.x, width, MAP[0].length * TILE));
  const camY = Math.round(camera(player.y, height, MAP.length * TILE));
  ctx.save();
  ctx.translate(-camX, -camY);

  MAP.forEach((row, r) => [...row].forEach((square, c) => {
    const x = c * TILE, y = r * TILE;
    ctx.fillStyle = COLORS[square] || '#f0f';
    ctx.fillRect(x, y, TILE + 1, TILE + 1); // 1 extra, so no thin lines show between squares
    if (square === '#') {
      ctx.fillStyle = '#857d8d';
      ctx.fillRect(x, y, TILE + 1, TILE * 0.3);
    } else if (square === 'T') {
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(x + TILE * 0.42, y + TILE * 0.55, TILE * 0.16, TILE * 0.4);
      ctx.fillStyle = '#2f6b35';
      ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE * 0.4, TILE * 0.36, 0, Math.PI * 2); ctx.fill();
    } else if (square === 'H') {
      ctx.fillStyle = '#f0dfc0';
      ctx.fillRect(x + TILE * 0.15, y + TILE * 0.45, TILE * 0.7, TILE * 0.5);
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(x + TILE * 0.42, y + TILE * 0.65, TILE * 0.16, TILE * 0.3);
      ctx.fillStyle = '#b5483a';
      ctx.beginPath(); ctx.moveTo(x + TILE * 0.05, y + TILE * 0.48); ctx.lineTo(x + TILE / 2, y + TILE * 0.08); ctx.lineTo(x + TILE * 0.95, y + TILE * 0.48); ctx.fill();
    }
  }));

  ctx.fillStyle = player.color;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(player.x, player.y, RADIUS, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  if (drag) {
    ctx.fillStyle = 'rgba(255, 255, 255, .25)';
    ctx.beginPath(); ctx.arc(drag.x0, drag.y0, 46, 0, Math.PI * 2); ctx.fill();
    const [dx, dy] = direction();
    ctx.fillStyle = 'rgba(255, 255, 255, .6)';
    ctx.beginPath(); ctx.arc(drag.x0 + dx * 30, drag.y0 + dy * 30, 20, 0, Math.PI * 2); ctx.fill();
  }
}

let last = performance.now();
function frame(now) {
  update(Math.min((now - last) / 1000, 0.05));
  last = now;
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
