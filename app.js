const hero = document.getElementById('hero');
const canvas = document.getElementById('lines');
const pen = canvas.getContext('2d');
const string = document.querySelector('#string path');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 52rem)');

/* ---------- Kites: each one springs back to its place, pushed by wind and by you ---------- */
const kites = [...document.querySelectorAll('.kite')].map((el, i) => ({
  el, i, li: el.parentElement, x: 0, y: 0, vx: 0, vy: 0, homeX: 0, homeY: 0, seed: i * 1.7,
}));
let size = { w: 0, h: 0, dpr: 1 };
let knot = { x: 0, y: 0 };
let held = null;
let moved = false;

function measure() {
  const box = hero.getBoundingClientRect();
  size = { w: box.width, h: box.height, dpr: Math.min(devicePixelRatio || 1, 2) };
  canvas.width = size.w * size.dpr;
  canvas.height = size.h * size.dpr;
  knot = { x: size.w * (phone.matches ? 0.9 : 0.72), y: size.h };
  for (const kite of kites) {
    const spot = kite.li.getBoundingClientRect();
    kite.homeX = spot.left - box.left;
    kite.homeY = spot.top - box.top;
    kite.half = kite.el.offsetWidth * 0.5;
  }
  layString();
}

/** One string from the kites' knot, down the side of the page, to the hand on the roof. */
function layString() {
  const page = document.body.getBoundingClientRect();
  const roofs = document.querySelector('.roofs');
  const at = roofs.createSVGPoint();
  [at.x, at.y] = [752, 231];
  const hand = at.matrixTransform(roofs.getScreenCTM());
  const start = { x: knot.x, y: hero.getBoundingClientRect().bottom - page.top };
  const end = { x: hand.x - page.left, y: hand.y - page.top };
  const edge = page.width - Math.max(10, Math.min(48, (page.width - 1000) / 5));
  const mid = (start.y + end.y) / 2;
  const turn = phone.matches ? 330 : 640; // on phones, stay at the edge until past the links
  string.setAttribute('d', `M${start.x} ${start.y}C${start.x} ${start.y + 260} ${edge} ${start.y + 200} ${edge} ${start.y + 640}`
    + `S${edge - 26} ${mid - 200} ${edge} ${mid}S${edge} ${end.y - turn - 260} ${edge - (phone.matches ? 0 : 12)} ${end.y - turn}S${end.x + 60} ${end.y - 160} ${end.x} ${end.y}`);
}

function drawStrings() {
  pen.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
  pen.clearRect(0, 0, size.w, size.h);
  pen.strokeStyle = '#1b235066';
  pen.lineWidth = 1.2;
  pen.beginPath();
  for (const kite of kites) {
    const x = kite.homeX + kite.x;
    const y = kite.homeY + kite.y;
    const sag = Math.max(0, 40 - Math.hypot(kite.x, kite.y) * 0.3);
    pen.moveTo(x, y);
    pen.quadraticCurveTo((x + knot.x) / 2, (y + knot.y) / 2 + sag, knot.x, knot.y);
  }
  pen.stroke();
}

function place(kite, tilt) {
  kite.el.style.transform = `translate(${kite.x.toFixed(1)}px, ${kite.y.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
}

let last = 0;
let paused = false;
let running = false;
function fly(now) {
  if (!running) return;
  const dt = Math.min((now - last) / 1000, 0.032);
  last = now;
  const t = now / 1000;
  const gust = Math.sin(t * 0.37) + 0.5 * Math.sin(t * 0.91);
  for (const kite of kites) {
    if (kite !== held) {
      const calm = kite.el.matches(':hover, :focus-visible') ? 0.1 : 1; // easier to catch
      const windX = (26 * gust + 20 * Math.sin(t * 0.8 + kite.seed)) * calm;
      const windY = 24 * Math.sin(t * 1.1 + kite.seed * 2) * calm;
      kite.vx += (windX - kite.x * 9 - kite.vx * 1.6) * dt;
      kite.vy += (windY - kite.y * 9 - kite.vy * 1.6) * dt;
      kite.x += kite.vx * dt;
      kite.y += kite.vy * dt;
    }
    const lean = (kite.homeX - knot.x) / size.w * 26;
    place(kite, lean + Math.max(-30, Math.min(30, kite.vx * 0.09)) + 3 * Math.sin(t * 1.3 + kite.seed));
  }
  drawStrings();
  requestAnimationFrame(fly);
}

function setRunning(on) {
  const should = on && !paused && !still.matches && !document.hidden;
  if (should === running) return;
  running = should;
  if (running) { last = performance.now(); requestAnimationFrame(fly); }
}
let heroVisible = true;
new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; setRunning(heroVisible); }).observe(hero);
document.addEventListener('visibilitychange', () => setRunning(heroVisible));

function drawStill() {
  for (const kite of kites) place(kite, (kite.homeX - knot.x) / size.w * 26);
  drawStrings();
}

const wind = document.getElementById('wind');
wind.addEventListener('click', () => {
  paused = !paused;
  wind.setAttribute('aria-pressed', String(paused));
  setRunning(heroVisible);
});

/* The pointer makes a breeze */
let lastPointer = null;
hero.addEventListener('pointermove', (event) => {
  const box = hero.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  if (lastPointer && !held && event.pointerType === 'mouse') {
    const push = Math.max(-60, Math.min(60, x - lastPointer.x));
    const lift = Math.max(-60, Math.min(60, y - lastPointer.y));
    for (const kite of kites) {
      const near = Math.hypot(kite.homeX + kite.x - x, kite.homeY + kite.y - y);
      if (near < 190) {
        const force = (1 - near / 190) * 3.2;
        kite.vx += push * force;
        kite.vy += lift * force;
      }
    }
  }
  lastPointer = { x, y };
});

/* Drag a kite, let go, and it swings back */
for (const kite of kites) {
  let from = null;
  kite.el.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    from = { x: event.clientX - kite.x, y: event.clientY - kite.y, sx: event.clientX, sy: event.clientY };
    moved = false;
  });
  kite.el.addEventListener('pointermove', (event) => {
    if (!from) return;
    if (!moved && Math.hypot(event.clientX - from.sx, event.clientY - from.sy) < 6) return;
    if (!moved) { moved = true; held = kite; kite.el.classList.add('held'); kite.el.setPointerCapture(event.pointerId); }
    const x = event.clientX - from.x;
    const y = event.clientY - from.y;
    [kite.vx, kite.vy] = [(x - kite.x) * 18, (y - kite.y) * 18];
    [kite.x, kite.y] = [x, y];
    if (!running) { place(kite, 0); drawStrings(); }
  });
  const release = () => {
    from = null;
    if (held !== kite) return;
    held = null;
    kite.el.classList.remove('held');
    if (!running) { [kite.x, kite.y] = [0, 0]; drawStill(); }
  };
  kite.el.addEventListener('pointerup', release);
  kite.el.addEventListener('pointercancel', release);
  kite.el.addEventListener('dragstart', (event) => event.preventDefault());
  kite.el.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    // A drag also ends in a click; keyboard clicks have no detail.
    if (!moved || event.detail === 0) open(kite.i, kite.el.querySelector('svg'));
  });
}

/* ---------- Project card: the kite flies into it ---------- */
const card = document.getElementById('card');
const cardKite = card.querySelector('.card-kite');
let current = 0;

function fill(i) {
  current = (i + kites.length) % kites.length;
  const id = kites[current].el.hash.slice(1);
  cardKite.firstElementChild.setAttribute('href', `#k-${id}`);
  const body = document.querySelector(`#${id} > div`).cloneNode(true);
  body.querySelector('h4').id = 'card-name';
  card.querySelector('.card-body').replaceChildren(...body.childNodes);
}

/** Move the "kite" name from one picture to another, so the browser animates between them. */
function change(fromKite, toKite, update) {
  if (!document.startViewTransition || still.matches) { update(); return; }
  if (fromKite) fromKite.style.viewTransitionName = 'kite';
  const move = document.startViewTransition(() => {
    if (fromKite) fromKite.style.viewTransitionName = '';
    update();
    if (toKite) toKite.style.viewTransitionName = 'kite';
  });
  move.finished.finally(() => { if (toKite) toKite.style.viewTransitionName = ''; });
}

function open(i, picture) {
  change(picture, cardKite, () => { fill(i); card.showModal(); });
}
function close() {
  const { el } = kites[current];
  change(cardKite, el.querySelector('svg'), () => { card.close(); el.focus({ preventScroll: true }); });
}
card.addEventListener('click', (event) => {
  if (event.target === card || event.target.closest('[data-close]')) close();
  const step = event.target.closest('[data-step]');
  if (step) change(null, null, () => fill(current + Number(step.dataset.step)));
});
card.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') fill(current + 1);
  if (event.key === 'ArrowLeft') fill(current - 1);
});

/* ---------- Start ---------- */
new ResizeObserver(() => { measure(); if (!running) drawStill(); }).observe(document.body);
still.addEventListener('change', () => { setRunning(heroVisible); if (!running) drawStill(); });
measure();
drawStill();
setRunning(true);
