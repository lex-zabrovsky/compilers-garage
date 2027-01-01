// A quantum particle on a disordered lattice, integrated live. Units: hbar = V = 1.

// ---- Physics -------------------------------------------------------------

/** One run on an nx × ny × nz lattice with hard walls. `energies` holds one value per site. */
export class Lattice {
  constructor(nx, ny, nz, energies) {
    Object.assign(this, { nx, ny, nz, size: nx * ny * nz, energies, time: 0 });
    const field = () => new Float64Array(this.size);
    this.a = field(); // real part of psi
    this.b = field(); // imaginary part
    this.p = field(); // probability |psi|²
    this.stages = [0, 1, 2, 3].map(() => [field(), field()]);
    this.ta = field();
    this.tb = field();
    this.reset();
  }

  reset() {
    const { nx, ny, nz } = this;
    this.a.fill(0);
    this.b.fill(0);
    this.a[(nx >> 1) + nx * ((ny >> 1) + ny * (nz >> 1))] = 1;
    this.time = 0;
  }

  /** out = sign · H v: own energy times the amplitude, minus the sum over neighbours. */
  applyH(v, out, sign) {
    const { nx, ny, nz, energies } = this;
    const nxy = nx * ny;
    for (let z = 0, i = 0; z < nz; z++)
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++, i++) {
          let hop = 0;
          if (x > 0) hop += v[i - 1];
          if (x < nx - 1) hop += v[i + 1];
          if (y > 0) hop += v[i - nx];
          if (y < ny - 1) hop += v[i + nx];
          if (z > 0) hop += v[i - nxy];
          if (z < nz - 1) hop += v[i + nxy];
          out[i] = sign * (energies[i] * v[i] - hop);
        }
  }

  /** One fourth-order Runge–Kutta step of da/dt = H b, db/dt = −H a, then renormalise. */
  step(dt, renormalise = true) {
    const { a, b, ta, tb, stages, size } = this;
    const offsets = [0, dt / 2, dt / 2, dt];
    for (let s = 0; s < 4; s++) {
      const [ka, kb] = stages[s];
      if (s === 0) {
        ta.set(a);
        tb.set(b);
      } else {
        const [la, lb] = stages[s - 1];
        for (let i = 0; i < size; i++) {
          ta[i] = a[i] + offsets[s] * la[i];
          tb[i] = b[i] + offsets[s] * lb[i];
        }
      }
      this.applyH(tb, ka, 1);
      this.applyH(ta, kb, -1);
    }
    const [[a1, b1], [a2, b2], [a3, b3], [a4, b4]] = stages;
    let norm = 0;
    for (let i = 0; i < size; i++) {
      a[i] += (dt / 6) * (a1[i] + 2 * a2[i] + 2 * a3[i] + a4[i]);
      b[i] += (dt / 6) * (b1[i] + 2 * b2[i] + 2 * b3[i] + b4[i]);
      norm += a[i] * a[i] + b[i] * b[i];
    }
    if (renormalise) {
      const scale = 1 / Math.sqrt(norm);
      for (let i = 0; i < size; i++) {
        a[i] *= scale;
        b[i] *= scale;
      }
    }
    this.time += dt;
  }

  /** Fills `p`; returns the peak, the sites in use (1 / Σp²) and the rms distance from the start. */
  measure() {
    const { nx, ny, nz, a, b, p } = this;
    const cx = nx >> 1, cy = ny >> 1, cz = nz >> 1;
    let peak = 0, squares = 0, r2 = 0;
    for (let z = 0, i = 0; z < nz; z++)
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++, i++) {
          const q = (p[i] = a[i] * a[i] + b[i] * b[i]);
          if (q > peak) peak = q;
          squares += q * q;
          r2 += q * ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2);
        }
    return { peak, sites: 1 / squares, radius: Math.sqrt(r2) };
  }
}

/** Small seeded generator, so that everyone's first picture is the same. */
export function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Drawing -------------------------------------------------------------

/** Opacity of a site: p / peak, or the same on a log scale covering `decades`. */
const opacity = (p, peak, decades) =>
  decades ? Math.min(1, Math.max(0, Math.log10(p / peak + 1e-12) / decades + 1)) : p / peak;

function drawSquare(ctx, side, lattice, peak, decades, colour) {
  const { nx, ny, p } = lattice;
  const small = (drawSquare.canvas ??= document.createElement('canvas'));
  small.width = nx;
  small.height = ny;
  const c = small.getContext('2d');
  const image = c.createImageData(nx, ny);
  for (let i = 0; i < p.length; i++) image.data[4 * i + 3] = 255 * opacity(p[i], peak, decades);
  c.putImageData(image, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = colour.data;
  c.fillRect(0, 0, nx, ny);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, side, side);
}

function drawCube(ctx, side, lattice, peak, decades, colour, view) {
  const L = lattice.nx, C = L >> 1, { p } = lattice;
  const [cy, sy, cp, sp] = [Math.cos(view.yaw), Math.sin(view.yaw), Math.cos(view.pitch), Math.sin(view.pitch)];
  const unit = side / (1.7 * L);
  const project = (x, y, z) => {
    const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
    const depth = y * sp + z1 * cp;
    const near = unit / (1 - depth / (3 * L));
    return [side / 2 + x1 * near, side / 2 + (y * cp - z1 * sp) * near, depth, near];
  };
  ctx.strokeStyle = colour.line;
  ctx.beginPath();
  for (const s of [-C, C])
    for (const t of [-C, C])
      for (const edge of [[[-C, s, t], [C, s, t]], [[s, -C, t], [s, C, t]], [[s, t, -C], [s, t, C]]]) {
        const [from, to] = edge.map((corner) => project(...corner));
        ctx.moveTo(from[0], from[1]);
        ctx.lineTo(to[0], to[1]);
      }
  ctx.stroke();
  const dots = [];
  for (let z = -C, i = 0; z <= C; z++)
    for (let y = -C; y <= C; y++)
      for (let x = -C; x <= C; x++, i++) {
        const alpha = opacity(p[i], peak, decades);
        if (alpha >= 0.03) dots.push([...project(x, y, z), alpha]);
      }
  dots.sort((m, n) => m[2] - n[2]);
  ctx.fillStyle = colour.data;
  for (const [x, y, , near, alpha] of dots) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, 0.42 * near, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Radius against time: this run, earlier runs faint, and the clean-lattice line √(2d)·t dashed. */
function drawChart(ctx, w, h, runs, config, colour) {
  const left = 26, bottom = 18, top = 8, right = 46;
  const X = (t) => left + ((w - left - right) * t) / config.end;
  const Y = (r) => h - bottom - ((h - bottom - top) * r) / config.maxRadius;
  ctx.font = `11px ${colour.font}`;
  ctx.fillStyle = colour.dim;
  ctx.strokeStyle = colour.line;
  ctx.strokeRect(left, top, w - left - right, h - bottom - top);
  ctx.textAlign = 'right';
  ctx.fillText(config.maxRadius, left - 5, top + 8);
  ctx.fillText('0', left - 5, h - bottom);
  ctx.fillText(config.end, w - right, h - 5);
  ctx.textAlign = 'left';
  ctx.fillText('radius R', left + 6, top + 13);
  ctx.fillText('time t', left, h - 5);
  ctx.strokeStyle = colour.dim;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(X(0), Y(0));
  ctx.lineTo(X(config.maxRadius / Math.sqrt(2 * config.d)), Y(config.maxRadius));
  ctx.stroke();
  ctx.setLineDash([]);
  runs.forEach((run, k) => {
    const last = k === runs.length - 1;
    ctx.strokeStyle = ctx.fillStyle = last ? colour.data : colour.dim;
    ctx.lineWidth = last ? 2 : 1;
    ctx.beginPath();
    run.points.forEach(([t, r], i) => (i ? ctx.lineTo(X(t), Y(r)) : ctx.moveTo(X(t), Y(r))));
    ctx.stroke();
    const end = run.points.at(-1);
    if (end && (last || end[0] >= config.end - 0.2)) ctx.fillText(`W=${run.W}`, X(end[0]) + 4, Y(end[1]) + 4);
  });
  ctx.lineWidth = 1;
}

// ---- Figures -------------------------------------------------------------

const FIGURES = {
  square: { d: 2, shape: [61, 61, 1], dt: 0.05, end: 50, decades: 4, maxRadius: 36, seed: 7 },
  cube: { d: 3, shape: [21, 21, 21], dt: 0.04, end: 40, decades: 3, maxRadius: 14, seed: 7 },
};
const STEPS_PER_SECOND = 180;

function mount(figure) {
  const config = FIGURES[figure.dataset.live];
  const $ = (name) => figure.querySelector(`[data-part="${name}"]`);
  const size = config.shape[0] * config.shape[1] * config.shape[2];
  const draws = new Float64Array(size); // u in [0, 1), rescaled by the slider
  const energies = new Float64Array(size);
  const lattice = new Lattice(...config.shape, energies);
  const view = { yaw: 0.7, pitch: 0.5 };
  const runs = [];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !still.matches;
  let visible = false, queued = false, previous = 0, owed = 0;

  const redraw = (source) => draws.forEach((_, i) => (draws[i] = source()));
  const done = () => lattice.time >= config.end - 1e-9;

  function restart() {
    const W = Number($('w').value);
    draws.forEach((u, i) => (energies[i] = W * (u - 0.5)));
    lattice.reset();
    if (runs.length && runs.at(-1).points.at(-1)[0] < config.end - 0.2) runs.pop(); // keep finished runs only
    const same = runs.findIndex((run) => run.W === W);
    if (same >= 0) runs.splice(same, 1);
    runs.push({ W, points: [[0, 0]] });
    if (runs.length > 5) runs.shift();
    $('w-value').textContent = W;
    previous = owed = 0;
    schedule();
  }

  function fit(canvas) {
    const scale = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return [ctx, w, h];
  }

  function draw() {
    const { peak, sites, radius } = lattice.measure();
    const style = getComputedStyle(figure);
    const pick = (name) => getComputedStyle($(name)).color;
    const colour = { data: pick('data'), dim: pick('dim'), line: pick('line'), font: style.fontFamily };
    const decades = $('log').checked && config.decades;
    const [ctx, side] = fit($('map'));
    (config.d === 2 ? drawSquare : drawCube)(ctx, side, lattice, peak, decades, colour, view);
    const points = runs.at(-1).points;
    if (lattice.time > points.at(-1)[0]) points.push([lattice.time, radius]);
    drawChart(...fit($('chart')), runs, config, colour);
    $('time').textContent = lattice.time.toFixed(1);
    $('sites').textContent = Math.round(sites);
    $('radius').textContent = radius.toFixed(1);
    $('play').textContent = done() ? 'Run again' : playing ? 'Pause' : 'Play';
  }

  function frame(now) {
    queued = false;
    if (playing && !done()) {
      owed = Math.min(6, owed + (previous ? ((now - previous) * STEPS_PER_SECOND) / 1000 : 3));
      for (; owed >= 1 && !done(); owed--) lattice.step(config.dt);
      previous = now;
    }
    draw();
    if (playing && !done()) schedule();
  }
  /** Draws at most once per frame, and not at all while the figure is off screen. */
  function schedule() {
    if (visible && !queued) {
      queued = true;
      requestAnimationFrame(frame);
    }
  }
  function setW(value) {
    $('w').value = value;
    playing = true;
    restart();
  }

  $('w').addEventListener('input', restart);
  $('log').addEventListener('change', schedule);
  $('new').addEventListener('click', () => {
    redraw(Math.random);
    runs.length = 0;
    restart();
  });
  $('play').addEventListener('click', () => {
    if (done()) return setW($('w').value);
    playing = !playing;
    previous = 0;
    schedule();
  });
  const stage = figure.closest('.stage');
  stage.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-w]');
    if (button) setW(button.dataset.w);
  });
  // The reader reached another part of the text. Nothing starts moving by itself under reduced motion.
  let arrival;
  const arrive = ({ w, log }) => {
    $('log').checked = log === 'true';
    if (Number(w) === Number($('w').value)) return schedule();
    $('w').value = w;
    playing = !still.matches;
    restart();
  };
  stage.addEventListener('part', ({ detail }) => {
    clearTimeout(arrival);
    if (detail.w !== undefined) arrival = setTimeout(arrive, 200, { ...detail }); // not for parts that fly past
  });

  if (config.d === 3) {
    const map = $('map');
    const turn = (yaw, pitch) => {
      view.yaw += yaw;
      view.pitch = Math.max(-1.5, Math.min(1.5, view.pitch + pitch));
      schedule();
    };
    map.addEventListener('pointerdown', (event) => map.setPointerCapture(event.pointerId));
    map.addEventListener('pointermove', (event) => {
      if (map.hasPointerCapture(event.pointerId)) turn(event.movementX / 100, event.movementY / 100);
    });
    map.addEventListener('keydown', (event) => {
      const move = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[event.key];
      if (!move) return;
      event.preventDefault();
      turn(...move);
    });
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    previous = 0;
    schedule();
  }).observe(figure);
  new ResizeObserver(schedule).observe(figure);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);

  redraw(random(config.seed));
  restart();
  figure.classList.add('ready');
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-live]').forEach(mount);
