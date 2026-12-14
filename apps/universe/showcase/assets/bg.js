/* Background variants for the frames. Every frame's markup has an empty .waves layer (the "glow" ground); this adds
 * the other variants as layers next to it and shows one at a time via data-bg on .stage. Every variant takes its
 * colours from the tone variables (--wv-*, --lw-c, --pt-*), so it still follows the card / account.
 *
 * The choice comes from the grid page's switcher: announced on the page's channel (FX.bus) and stored in localStorage
 * ('slash-showcase-bg'), so every frame changes together, keeps it after a reload, and other open tabs follow it
 * (the storage event).
 * Load after fx.js.
 *
 * Kept light on purpose, since two or three of these run side by side:
 *   - The soft light (the glow blobs, the spotlight, the glow behind the engraving) is painted into small 2D canvases
 *     at a fifth of the tile's size and stretched to fill it. It is all heavily blurred, so that looks the same, and
 *     each shape is blurred once into a cached sprite (again only while the tone's colours ease), not live every frame.
 *   - One clock drives every layer, each at its own rate: the slow light and the line waves 30 times a second (they
 *     move a few px a second, so more frames add only work), the particles up to 60. Nothing runs while the tile is out
 *     of view, the page is hidden or the layer isn't showing.
 *   - Only the picked variant exists: each layer is built (canvases, WebGL contexts, shaders) the first time it shows,
 *     so a tile never sets up variants nobody picks, and a WebGL layer that is switched away from gives back its
 *     drawing buffers until it shows again.
 *   - The WebGL layers (and Banknote, on WebGPU) render at most 2 device px per CSS px, about 4 MP at most, and lay over
 *     the ground with plain alpha (or none) rather than a blend mode, so the compositor doesn't have to read back what's
 *     under them.
 */
(function () {
  const KEY = 'slash-showcase-bg';
  const VARIANTS = ['glow', 'spot', 'lines', 'lines-tint', 'particles', 'particles-tint', 'banknote'];
  const stage = document.querySelector('.stage');
  const waves = stage && stage.querySelector('.waves');
  if (!stage || !waves) return;

  /* ── One clock for every layer ─────────────────────────────────────────────────────────────────────────────────
   * A job runs while its layer is showing and it either animates or has something new to draw (dirty, or the tone's
   * colours are easing). Its frames are spaced at least 1000/fps ms apart, less a little slack so a 60 Hz screen
   * doesn't drop to every other frame. Layers are handed the motion clock, which runs at data-speed times real time
   * (1 unless the Background Lab changes it); the spacing between frames stays in real time. */
  const jobs = [];
  const unbuilt = new Map();                                 // layer → how to build it, for layers not shown yet
  let raf = 0, inView = true, speed = 1, clock = 0, lastNow = 0;
  // with reduced motion the ground draws once (and again when the tone or size changes) and the grain stands still
  const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // the frosted-glass elements this frame has handed over (Ground.frost, near the end) and what they're painted from
  const frost = { hosts: [], backs: [], sources: [], snap: null, sctx: null, k: 1 / 4, snapLast: -1e9, snapDirty: false, hostsDirty: false,
    ink: '#000', vig: null, lift: 0, ro: null };
  const wants = (j) => j.shown && (j.animated || j.dirty || Tone.moving());
  function tick(now) {
    raf = 0;
    clock = lastNow ? clock + Math.min(100, now - lastNow) * speed : now;
    lastNow = now;
    let drew = false;                                        // did a ground layer draw this frame (for the frost)
    for (const j of jobs) {
      if (!wants(j)) continue;
      if (now - j.last >= 1000 / j.fps - 4) {
        j.last = now; j.dirty = false; j.run(clock);
        if (j.ground) { drew = true; frostCache(j.canvas); }
      }
    }
    frostTick(now, drew);
    wake();
  }
  function wake() {
    const go = inView && !document.hidden && (jobs.some(wants) || frostPending());
    if (go && !raf) raf = requestAnimationFrame(tick);
    else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  function job(o) { Object.assign(o, { last: -1e9, dirty: true, shown: false }); jobs.push(o); return o; }
  // which layers show follows data-bg (and data-engrave): read once per change, not every frame. A layer showing for
  // the first time is built now; a job whose layer goes away frees what it can (free(), on the WebGL layers)
  const showing = (el) => el.isConnected && getComputedStyle(el).display !== 'none';
  function syncShown() {
    for (const [layer, build] of unbuilt) if (showing(layer)) { unbuilt.delete(layer); build(layer); }
    for (const j of jobs) {
      const s = showing(j.layer);
      if (s && !j.shown) j.dirty = true;
      if (!s && j.shown && j.free) j.free();
      j.shown = s;
    }
    frostSync();
    wake();
  }
  document.addEventListener('visibilitychange', wake);
  if ('IntersectionObserver' in window) {
    // out of view (a phone scrolling the page), the stage's CSS animations (the film grain) pause too
    new IntersectionObserver((es) => {
      inView = es[es.length - 1].isIntersecting;
      stage.classList.toggle('offscreen', !inView);
      wake();
    }).observe(stage);
  }

  /* ── Tone ──────────────────────────────────────────────────────────────────────────────────────────────────────
   * The tone's colours, read from the stage's CSS variables when data-tone changes and eased there over 1.4s in JS
   * (rather than as CSS transitions on the stage, which restyled every element in the frame on every frame of the
   * change). */
  const cv = document.createElement('canvas').getContext('2d');
  function parse(c) {                                        // any CSS colour → [r, g, b], 0..255
    cv.fillStyle = '#000'; cv.fillStyle = (c || '').trim() || '#000';
    const s = cv.fillStyle;
    if (s[0] === '#') return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    return (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  }
  const Tone = (function () {
    const COLS = ['hi', 'mid', 'lo', 'deep', 'a1', 'a2'];
    function read() {
      const cs = getComputedStyle(stage), v = (n) => cs.getPropertyValue(n);
      const num = (n) => { const x = parseFloat(v(n)); return Number.isFinite(x) ? x : 1; };
      const o = { lw: parse(v('--lw-c') || '#fff'), pt: ['--pt-1', '--pt-2', '--pt-3'].map((n) => parse(v(n) || '#fff')),
        k: num('--wv-k'), ak: num('--wv-ak') };
      for (const c of COLS) o[c] = parse(v('--wv-' + c));
      return o;
    }
    const mix = (a, b, e) => (Array.isArray(a) ? a.map((x, i) => mix(x, b[i], e)) : a + (b - a) * e);
    let cur = read(), from = cur, to = cur, since = 0;
    // A new tone eases in, and so does a new background (Engraved Tint sets its own light). Colours set inline on the
    // stage (the Background Lab's pickers) apply at once.
    new MutationObserver((ms) => {
      to = read();
      if (ms.every((m) => m.attributeName === 'style')) { cur = from = to; since = 0; for (const j of jobs) j.dirty = true; }
      else { from = cur; since = performance.now(); }
      wake();
    }).observe(stage, { attributes: true, attributeFilter: ['data-tone', 'data-bg', 'style'] });
    return {
      // the colours now: the same object while settled, a new one each call while easing (so layers can tell)
      at() {
        if (!since) return cur;
        const k = Math.min(1, (performance.now() - since) / 1400), e = k * k * (3 - 2 * k), o = {};
        for (const n in to) o[n] = mix(from[n], to[n], e);
        cur = o;
        if (k >= 1) { since = 0; for (const j of jobs) j.dirty = true; }   // one last draw at the settled colours
        return cur;
      },
      moving: () => since !== 0,
    };
  })();

  /* ── Soft light ────────────────────────────────────────────────────────────────────────────────────────────────
   * Shapes are given as CSS boxes would be: x, y, w, h in % of the tile, blur in vw (% of its width), a gradient
   * (radial "closest-side" unless `ell` gives centre and radii in % of the box; or conic / linear), a blend
   * ('screen' or plain), an alpha from the tone, and a slow motion. Motions follow the CSS keyframes they replace:
   * from the shape's own state to `to`, ease-in-out, back and forth over `dur` seconds (`rev` starts at the far end).
   * Transforms apply about the box centre (or `origin`), with translate in % of the box. */
  const LOW = 5;                                              // CSS px per soft-canvas px
  const bezier = (x1, y1, x2, y2) => {                        // CSS cubic-bezier(), solved for x by Newton steps
    const c = (a, b) => [3 * a, 3 * (b - a) - 3 * a, 1 - 3 * b + 3 * a];
    const [ax, bx, cx] = c(x1, x2), [ay, by, cy] = c(y1, y2);
    const X = (t) => ((cx * t + bx) * t + ax) * t, Y = (t) => ((cy * t + by) * t + ay) * t, dX = (t) => (3 * cx * t + 2 * bx) * t + ax;
    return (x) => { let t = x; for (let i = 0; i < 6; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t = Math.min(1, Math.max(0, t - (X(t) - x) / d)); } return Y(t); };
  };
  const EASE = bezier(.42, 0, .58, 1);                       // CSS ease-in-out
  function swing(now, dur, rev) {                            // an `alternate` (or `alternate-reverse`) animation's progress
    const t = now / 1000 / dur, n = Math.floor(t), f = t - n;
    const d = (n % 2 ? 1 - f : f);
    return EASE(rev ? 1 - d : d);
  }
  const MOVES = {
    a: { tx: 3, ty: -2, s: 1.07 },
    b: { r: -26, tx: -4, ty: 3, s: 1.06 },
    c: { tx: -5, ty: 6, s: .92 },
    sway: { r: 3 },
  };
  const K = (T) => T.k;

  // The glow ground: a faint diagonal wash, then (in this order) the warm floor, the light pool behind the subject, a
  // diagonal ribbon, a top-right key light, a bottom-left rim, two saturated accents, and four dark pockets (plain
  // blend, on top) that let parts of the ground fall to near black. --wv-k dims the main light per tone, --wv-ak the
  // accents.
  const GLOW = [
    { kind: 'linear', x: 0, y: 0, w: 100, h: 100, angle: 155, stops: [['deep', .1, 0], ['deep', 0, .4], ['lo', 0, .65], ['lo', .1, 1]] },
    { x: 0, y: 0, w: 100, h: 100, ell: [50, 42, 90, 70], stops: [['deep', .14, 0], ['deep', 0, .7]] },
    { x: 18, y: 72, w: 64, h: 46, blur: 8.5, blend: 'screen', alpha: K, move: ['b', 52, true], stops: [['deep', .7, 0], ['deep', 0, 1]] },
    { x: 12, y: 8, w: 76, h: 74, blur: 8.5, blend: 'screen', alpha: K, move: ['a', 34], stops: [['mid', .55, 0], ['lo', .22, .55], ['lo', 0, 1]] },
    { x: -20, y: 44, w: 140, h: 16, rot: -22, blur: 6, blend: 'screen', alpha: K, move: ['b', 40], stops: [['hi', .7, 0], ['mid', .2, .6], ['mid', 0, 1]] },
    { x: 66, y: -22, w: 46, h: 62, blur: 7.5, blend: 'screen', alpha: K, move: ['c', 44], stops: [['hi', .8, 0], ['lo', .3, .55], ['lo', 0, 1]] },
    { x: -16, y: 58, w: 36, h: 56, blur: 7.5, blend: 'screen', alpha: K, move: ['c', 48, true], stops: [['mid', .55, 0], ['mid', 0, 1]] },
    { x: 68, y: 52, w: 40, h: 56, blur: 8.5, blend: 'screen', alpha: (T) => .55 * T.ak, move: ['c', 38], stops: [['a1', .75, 0], ['a1', .2, .55], ['a1', 0, 1]] },
    { x: -10, y: -18, w: 44, h: 58, blur: 8.5, blend: 'screen', alpha: (T) => .5 * T.ak, move: ['a', 46, true], stops: [['a2', .75, 0], ['a2', .2, .55], ['a2', 0, 1]] },
    { x: -14, y: 30, w: 48, h: 70, blur: 6.5, move: ['b', 56], stops: [['black', .85, 0], ['black', .4, .6], ['black', 0, 1]] },
    { x: 56, y: -24, w: 40, h: 52, blur: 6.5, move: ['c', 60, true], stops: [['black', .7, 0], ['black', .3, .6], ['black', 0, 1]] },
    { x: 46, y: 70, w: 44, h: 46, blur: 7, move: ['a', 50], stops: [['black', .75, 0], ['black', .3, .6], ['black', 0, 1]] },
    { x: 20, y: -26, w: 42, h: 50, blur: 7, move: ['b', 64, true], stops: [['black', .65, 0], ['black', .25, .6], ['black', 0, 1]] },
  ];
  // Spotlight: a soft lamp above the top edge, a beam from it swaying ±3° over 18s, a breathing haze, a pool of light
  // on the floor
  const SPOT = [
    { x: 28, y: -30, w: 44, h: 46, blur: 4, blend: 'screen', alpha: K, stops: [['hi', .42, 0], ['mid', .12, .6], ['mid', 0, 1]] },
    { kind: 'conic', x: 5, y: -6, w: 90, h: 116, origin: [50, 0], rot: -3, move: ['sway', 18], from: 160, at: [50, 0], blur: 2.6, blend: 'screen',
      alpha: (T) => .9 * T.k, stops: [['hi', 0, 0], ['hi', .09, 8], ['hi', .2, 20], ['hi', .09, 32], ['hi', 0, 40], ['hi', 0, 360]] },
    { x: 0, y: 0, w: 100, h: 100, ell: [50, 40, 55, 60], alpha: (T, now) => T.k * (.7 + .3 * swing(now, 9)), stops: [['deep', .3, 0], ['deep', 0, .7]] },
    { x: 14, y: 72, w: 72, h: 30, blur: 3, blend: 'screen', alpha: K, stops: [['mid', .32, 0], ['lo', .12, .6], ['lo', 0, 1]] },
  ];
  // The soft glow behind the engraved lines
  const ENGRAVE_GLOW = [
    { x: 15, y: 10, w: 70, h: 75, blur: 5, blend: 'screen', alpha: K, stops: [['mid', .4, 0], ['lo', .12, .6], ['lo', 0, 1]] },
  ];

  const col = (T, key) => (key === 'black' ? [0, 0, 0] : T[key]);
  const rgba = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${+a.toFixed(4)})`;
  // CSS mixes gradient colours with alpha premultiplied, canvas without (so a fade from a bright colour to a dimmer
  // one sags darker in between); a few extra stops between each pair, worked out the CSS way, make them match
  function addStops(grad, T, stops, unit) {
    stops.forEach(([key, a, at], i) => {
      if (i) {
        const [k0, a0, at0] = stops[i - 1], c0 = col(T, k0), c1 = col(T, key);
        for (let n = 1; n < 4; n++) {
          const t = n / 4, A = a0 + (a - a0) * t;
          const c = A > 0 ? c0.map((v, j) => (v * a0 * (1 - t) + c1[j] * a * t) / A) : c1;
          grad.addColorStop((at0 + (at - at0) * t) / unit, rgba(c, A));
        }
      }
      grad.addColorStop(at / unit, rgba(col(T, key), a));
    });
  }
  function paint(g, s, T, pad, w, h) {                       // the shape, unblurred, its box at (pad, pad)
    g.save();
    let grad;
    if (s.kind === 'conic') {                                // CSS conic angles start at 12 o'clock, canvas ones at 3
      grad = g.createConicGradient((s.from - 90) * Math.PI / 180, pad + s.at[0] / 100 * w, pad + s.at[1] / 100 * h);
      addStops(grad, T, s.stops, 360);
    } else if (s.kind === 'linear') {                        // CSS gradient line: through the centre, ends level with the corners
      const r = s.angle * Math.PI / 180, dx = Math.sin(r), dy = -Math.cos(r), len = Math.abs(w * dx) + Math.abs(h * dy);
      const cx = pad + w / 2, cy = pad + h / 2;
      grad = g.createLinearGradient(cx - dx * len / 2, cy - dy * len / 2, cx + dx * len / 2, cy + dy * len / 2);
      addStops(grad, T, s.stops, 1);
    } else {
      const [ex, ey, rx, ry] = s.ell || [50, 50, 50, 50];
      g.beginPath(); g.rect(pad, pad, w, h); g.clip();
      g.translate(pad + ex / 100 * w, pad + ey / 100 * h); g.scale(rx / 100 * w, ry / 100 * h);
      grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      addStops(grad, T, s.stops, 1);
      g.fillStyle = grad; g.fillRect(-1e4, -1e4, 2e4, 2e4);
      g.restore();
      return;
    }
    g.fillStyle = grad; g.fillRect(pad, pad, w, h);
    g.restore();
  }
  function sprite(sp, s, T, cw, ch) {                        // the shape blurred, cached (canvases reused)
    const w = Math.max(1, s.w / 100 * cw), h = Math.max(1, s.h / 100 * ch), b = (s.blur || 0) / 100 * cw;
    const pad = b > .3 ? Math.ceil(3 * b) + 1 : 0;           // a Gaussian has all but faded by 3σ
    const W = Math.ceil(w + 2 * pad), H = Math.ceil(h + 2 * pad);
    sp = sp || { c: document.createElement('canvas') };
    const size = (c) => { if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'); g.clearRect(0, 0, W, H); return g; };
    const out = size(sp.c);
    if (pad) {
      sp.raw = sp.raw || document.createElement('canvas');
      paint(size(sp.raw), s, T, pad, w, h);
      out.filter = `blur(${b.toFixed(2)}px)`; out.drawImage(sp.raw, 0, 0); out.filter = 'none';
    } else paint(out, s, T, 0, w, h);
    Object.assign(sp, { pad, w, h });
    return sp;
  }
  function place(ctx, s, sp, T, now, cw, ch) {
    const a = s.alpha ? s.alpha(T, now) : 1;
    if (a <= .002) return;
    const bx = s.x / 100 * cw, by = s.y / 100 * ch, o = s.origin || [50, 50];
    const ox = bx + o[0] / 100 * sp.w, oy = by + o[1] / 100 * sp.h;
    const base = s.rot || 0;
    let r = base, tx = 0, ty = 0, sc = 1;
    if (s.move) {
      const m = MOVES[s.move[0]], p = swing(now, s.move[1], s.move[2]);
      r = base + ((m.r ?? base) - base) * p; tx = (m.tx || 0) * p; ty = (m.ty || 0) * p; sc = 1 + ((m.s ?? 1) - 1) * p;
    }
    ctx.setTransform(1, 0, 0, 1, ox, oy);
    if (r) ctx.rotate(r * Math.PI / 180);
    if (tx || ty) ctx.translate(tx / 100 * sp.w, ty / 100 * sp.h);
    if (sc !== 1) ctx.scale(sc, sc);
    ctx.globalAlpha = Math.min(1, a);
    ctx.globalCompositeOperation = s.blend || 'source-over';
    ctx.drawImage(sp.c, bx - ox - sp.pad, by - oy - sp.pad);
  }
  function softLayer(layer, canvas, shapes, animated) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    let cw = 0, ch = 0, sprites = [], madeFor = null;
    const size = () => {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      cw = Math.max(2, Math.round(W / LOW)); ch = Math.max(2, Math.round(H / LOW));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; madeFor = null; }
    };
    const j = job({ layer, canvas, fps: 30, animated: animated && !still, ground: true, run(now) {
      size();
      if (!cw) return;
      const T = Tone.at();
      if (madeFor !== T) { sprites = shapes.map((s, i) => sprite(sprites[i], s, T, cw, ch)); madeFor = T; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, cw, ch);
      shapes.forEach((s, i) => place(ctx, s, sprites[i], T, now, cw, ch));
    } });
    new ResizeObserver(() => { j.dirty = true; wake(); }).observe(canvas);
    return j;
  }

  // ── Layers ──
  // Fallback engraving (no WebGL 2): static nested flowing lines, like the wavy engraving on the Slash wave card
  function wavesSVG() {
    const W = 1600, paths = [];
    for (let i = 0; i < 38; i++) {
      const y0 = -120 + i * 32;
      let d = '';
      for (let x = -100; x <= W + 100; x += 20) {
        const y = y0 + 46 * Math.sin(x * 0.0038 + i * 0.16) + 16 * Math.sin(x * 0.0105 + i * 0.47);
        d += (x === -100 ? 'M' : 'L') + x + ' ' + y.toFixed(1);
      }
      paths.push(`<path d="${d}"/>`);
    }
    return `<svg viewBox="0 0 ${W} 1000" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1.1" vector-effect="non-scaling-stroke">${paths.join('')}</svg>`;
  }

  // The layers, empty until they first show (the builders are at the end); CSS shows one per data-bg
  const layers = { glow: waves };
  let anchor = waves;
  for (const name of ['spot', 'lines', 'particles', 'banknote']) {
    const el = document.createElement('div');
    el.className = 'bgv ' + name;
    anchor.after(el);
    anchor = layers[name] = el;
  }

  // Device px per CSS px for the WebGL layers: the screen's, but no more than 2, and less on very large tiles
  const density = (w, h) => Math.min(2, devicePixelRatio || 1, Math.sqrt(4.2e6 / (w * h)));
  // A frame that reads the background as an image (17-virtual-card's WebGPU glass) marks its stage data-bg-readable:
  // its WebGL layers then keep their last drawing, which is otherwise cleared once it's on screen
  const READABLE = stage.hasAttribute('data-bg-readable');
  // A background's own defaults, where it has some: Engraved Tint's look as tuned in the Background Lab (its light,
  // accents and finish are in stage.css). A frame's own data attribute still wins, so frames that shape their own curves
  // (warp, scale, angle, seed) keep them and neighbouring tiles don't repeat each other.
  const PRESETS = {
    'lines-tint': { speed: .5, lwSpacing: 11, lwWidth: .5, lwStretch: 1.5, lwBand: 3.3, lwBright: .16, lwSpeed: .14, lwCycle: 9.3,
      lwWarp: 4, lwScale: .3, lwRot: 14, lwSeed: 0 },
    // Banknote's look (its layer, below, reads these; lengths in CSS px, centres in % of the tile)
    banknote: { bnSpacing: 5, bnThin: 1, bnThick: 4.8, bnTwist: 15, bnLobes: 51, bnRosette: .95, bnX: 14, bnY: -34, bnCentres: 1,
      bnSpread: 9.1, bnUnder: .71, bnScale: 2.02, bnContrast: 2.01, bnSwirl: -.98, bnRibbons: 2, bnStretch: 1.18, bnAngle: 0,
      bnTurbulence: .6, bnSpeed: 0, bnSeed: 0, bnSwirls: 1, bnSx: 56, bnSy: 39, bnBands: 5.5, bnOffset: .16, bnLean: 90, bnArms: 0,
      bnEdge: .79, bnUnderlay: 0, bnInk: .34, bnBleed: 2.27, bnMisreg: 1.5, bnBright: .93 },
  };
  window.BG_PRESETS = PRESETS;                                // the Background Lab starts each background on these
  const opt = (k, d) => {
    const v = parseFloat(stage.dataset[k]);
    if (Number.isFinite(v)) return v;
    const p = PRESETS[stage.dataset.bg];
    return p && k in p ? p[k] : d;
  };
  // A layer's settings come from the stage's data attributes (and the background's defaults). The Background Lab
  // changes them while it runs, and switching background can change the defaults, so each change bumps `rev` and the
  // layers re-read their settings on their next frame (never on every frame).
  let rev = 0;
  new MutationObserver((ms) => {
    if (!ms.some((m) => m.attributeName.startsWith('data-') && m.attributeName !== 'data-tone')) return;
    rev++; speed = opt('speed', 1);
    for (const j of jobs) j.dirty = true;
    wake();
  }).observe(stage, { attributes: true });
  speed = opt('speed', 1);
  function program(gl, vsrc, fsrc) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; };
    const vs = sh(gl.VERTEX_SHADER, vsrc), fs = sh(gl.FRAGMENT_SHADER, fsrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
    gl.useProgram(prog);
    return prog;
  }

  /* ── Line waves (the Engraved variants) ──────────────────────────────────────────────────────────────────────
   * A field of fine parallel lines, turned -33°, bent by a few slow overlapping sine waves so they flow in silky
   * curves, lit by a soft band of light (and a fainter second one) that drifts across them; outside the bands the lines
   * sit at a low glow. Drawn per pixel in one full-screen triangle: each pixel finds how far it is from the nearest
   * line in screen pixels (via fwidth) and covers itself accordingly, so lines stay crisp, anti-aliased and the same
   * width wherever the waves stretch or crowd them. Colour runs from the tone's line colour (--lw-c) towards white
   * and back along the field, the pattern slowly cycling, and the field fades out towards the tile's edges.
   * Settings follow the React Bits "Line Waves" setup the look was matched to (warp 1 at scale 0.6, highlight width
   * 2.05, brightness 0.45, no glow, colour cycle speed 4, speed 0.12), with finer, sparser lines: 0.45px wide (swelling
   * only a little in the light) on a 22px spacing rather than 0.7px at ~9.5px.
   * Each frame can shape its own curves with data attributes on its .stage, so neighbouring tiles don't repeat each
   * other: data-lw-warp (how far the lines bend), data-lw-scale (how long the bends are), data-lw-rot (the lines' angle,
   * degrees), data-lw-stretch (draws the waves out sideways, for wide strips), data-lw-spacing (px between lines) and
   * data-lw-seed (a head start in the motion, so tiles are at different points of the flow); the Background Lab also
   * sets data-lw-width, data-lw-bright, data-lw-band, data-lw-speed and data-lw-cycle. Unset values use the defaults
   * below. */
  const LW = { spacing: 22, width: 0.45, rotation: -33, warp: 1, scale: 0.6, band: 2.05, brightness: 0.45, cycle: 4, speed: 0.12 };

  const VS = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() { gl_Position = vec4(P[gl_VertexID], 0.0, 1.0); }`;

  const FS = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uT, uCyc, uLines, uW, uPx, uBright, uBand, uWarp, uScale, uRot, uNorm, uStretch, uK;
uniform vec3 uCol;
out vec4 o;

float rand1(float n) { return fract(sin(n * 91.345) * 47453.5453); }

void main() {
  // fade towards the tile's edges: full strength inside an ellipse 35% of the way out (radii 85% of the width and 80%
  // of the height, centred a little above the middle), nothing at its rim
  vec2 uv = gl_FragCoord.xy / uRes;
  float fade = clamp((1.0 - length(vec2((uv.x - 0.5) / 0.85, (0.55 - uv.y) / 0.8))) / 0.65, 0.0, 1.0);

  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uNorm;          // pattern units: uNorm device px each
  p.x /= uStretch;                                         // a wide tile can draw the waves out sideways
  float cr = cos(uRot), sr = sin(uRot);
  p = vec2(cr * p.x - sr * p.y, sr * p.x + cr * p.y);
  float t = uT;

  // flow: three slow sine layers, the first one itself wobbling, so the lines never settle into a pattern
  vec2 q = p / uScale;
  float flow = 0.58 * sin(q.x * 1.05 + t * 0.37 + 0.7 * sin(q.y * 0.8 - t * 0.23))
             + 0.24 * sin(q.x * 2.1 - q.y * 0.7 - t * 0.29 + 2.0)
             + 0.11 * sin(q.y * 2.6 + q.x * 0.6 + t * 0.33 + 0.9);
  float y = p.y + flow * uWarp * uScale * 0.48;
  float ph = y * uLines;                                   // line index, fractional
  float fw = max(fwidth(ph), 1e-5);                        // lines per screen pixel here

  // light: a broad band and a narrower, fainter one, each drifting and swaying along the field
  float c1 = 0.2 * sin(t * 0.16) + 0.08 * sin(t * 0.27 + 1.1) + 0.12 * sin(p.x * 1.5 - t * 0.31 + 0.6);
  float c2 = -0.32 + 0.18 * sin(t * 0.12 + 2.3) + 0.07 * sin(p.x * 2.7 + t * 0.2);
  float b1 = (y - c1) / (0.125 * uBand), b2 = (y - c2) / (0.07 * uBand);
  float lit = max(exp(-b1 * b1), 0.65 * exp(-b2 * b2));
  float light = 0.08 + 0.92 * lit;

  // coverage of a line uW px wide (a little wider in the light), box-filtered over this pixel
  float d = abs(fract(ph + 0.5) - 0.5) / fw;
  float w = uW * uPx * (1.0 + 0.6 * lit);
  float cov = clamp(min(d + 0.5 * w, 0.5) - max(d - 0.5 * w, -0.5), 0.0, 1.0);
  float dense = smoothstep(0.2, 0.5, fw);                  // lines closer than ~2px: blend to their average
  cov = mix(cov, min(w * fw, 1.0), dense);
  float vary = mix(1.0, 0.6 + 0.4 * rand1(floor(ph + 0.5)), 0.5 * (1.0 - dense));   // each line a touch different

  float toWhite = 0.5 + 0.5 * sin(6.2832 * (y * 0.3 + p.x * 0.2) + uCyc);
  vec3 col = mix(uCol, vec3(1.0), 0.45 * toWhite);
  vec3 rgb = col * (cov * light * vary * uBright * uK * fade);
  o = vec4(rgb, max(rgb.r, max(rgb.g, rgb.b)));            // premultiplied; laid over the ground with plain alpha
}`;

  function lineWaves(layer, canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: READABLE });
    if (!gl) return false;
    const prog = program(gl, VS, FS);
    if (!prog) return false;
    const U = {};
    for (const n of ['uRes', 'uT', 'uCyc', 'uLines', 'uW', 'uPx', 'uBright', 'uBand', 'uWarp', 'uScale', 'uRot', 'uNorm', 'uStretch', 'uCol', 'uK']) U[n] = gl.getUniformLocation(prog, n);
    let seed = 0, flow = LW.speed, cycle = LW.cycle, applied = -1;
    const apply = () => {
      applied = rev;
      gl.uniform1f(U.uW, opt('lwWidth', LW.width)); gl.uniform1f(U.uBright, opt('lwBright', LW.brightness)); gl.uniform1f(U.uBand, opt('lwBand', LW.band));
      gl.uniform1f(U.uWarp, opt('lwWarp', LW.warp)); gl.uniform1f(U.uScale, opt('lwScale', LW.scale));
      gl.uniform1f(U.uRot, opt('lwRot', LW.rotation) * Math.PI / 180);
      seed = opt('lwSeed', 0); flow = opt('lwSpeed', LW.speed); cycle = opt('lwCycle', LW.cycle);
      cssW = cssH = 0;                                       // spacing and stretch are set with the size
    };

    let cssW = 0, cssH = 0;
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || (w === cssW && h === cssH)) return;
      cssW = w; cssH = h;
      const px = density(w, h);
      canvas.width = Math.round(w * px); canvas.height = Math.round(h * px);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uPx, px);
      // The pattern unit is the tile's height, or 0.6 of its width if that's larger, so a short, wide tile shows a
      // zoomed-in slice of the same pattern rather than a squeezed one; lines keep the same spacing either way
      const norm = Math.max(h, w * .6);
      gl.uniform1f(U.uNorm, norm * px);
      gl.uniform1f(U.uLines, norm / opt('lwSpacing', LW.spacing));   // lines per pattern unit
      gl.uniform1f(U.uStretch, opt('lwStretch', 1));
    };
    let t = 0, cyc = 0, last = 0;                            // the flow and the colour cycle, advanced at their own speeds
    const j = job({ layer, canvas, fps: 30, animated: !still, ground: true, free() { canvas.width = canvas.height = 1; cssW = cssH = 0; }, run(now) {
      if (applied !== rev) apply();
      size();
      if (!cssW) return;
      const T = Tone.at(), dt = last ? (now - last) / 1000 : 0;
      last = now; t += dt * flow * 2; cyc += dt * cycle * 0.05;
      gl.uniform1f(U.uT, t + seed);
      gl.uniform1f(U.uCyc, cyc);
      gl.uniform3f(U.uCol, T.lw[0] / 255, T.lw[1] / 255, T.lw[2] / 255);
      gl.uniform1f(U.uK, T.k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } });
    new ResizeObserver(() => { j.dirty = true; wake(); }).observe(canvas);
    return true;
  }


  /* ── Particles ─────────────────────────────────────────────────────────────────────────────────────────────────
   * A drifting 3D field of soft dots on plain dark grey, after React Bits "Particles" (the settings it was matched to:
   * 200 dots, spread 7, size 45, size randomness 1, speed 0.1, glow 0.5, twinkle 0.3, depth of field 0.1, drift
   * forward at 1, camera 20). Dots sit in a sphere stretched 10× in depth and seen through a narrow (15°) perspective
   * camera; each bobs on its own slow sines, the cloud turns gently, and the whole field flows towards the viewer,
   * wrapping round to the back, so near dots swell past the camera. Each dot is an instanced quad: a disc with a soft
   * halo (glow), blurred the nearer it is to the camera (depth of field), its alpha flickering a little (twinkle).
   * Colours come from three tone variables (--pt-1 bright, --pt-2 mid, --pt-3 dim; eased when the tone changes) or a
   * tile's own data-pt-colors. Each tile can set its own field on .stage: data-pt-count, data-pt-size, data-pt-rand, data-pt-spread,
   * data-pt-speed, data-pt-drift, data-pt-glow, data-pt-twinkle, data-pt-dof, data-pt-mix (how often each of the three
   * colours is picked, e.g. "5,3,2") and data-pt-seed (a different scatter). */
  const PT = { count: 200, spread: 7, size: 45, rand: 1, speed: 0.1, glow: 0.5, twinkle: 0.3, dof: 0.1, drift: 1, camera: 20 };

  const PT_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 aPos;
layout(location = 2) in vec4 aRnd;
layout(location = 3) in float aPal;
uniform mat3 uRot;
uniform vec3 uPal[3];
uniform vec2 uView;
uniform float uSpread, uTime, uCamera, uAspect, uRatio, uSize, uRand, uBlur, uFocus, uGlow, uTwinkle, uTravel;
out vec2 vLocal;
out float vRadius, vBlur, vAlpha, vHalo, vSeed;
out vec3 vColor;
const float FOCAL = 7.595754;                              // 1 / tan(7.5°): a 15° field of view

void main() {
  vec3 pos = aPos * uSpread;
  pos.z *= 10.0;
  vec4 r = aRnd;
  vec3 bob = vec3(sin(uTime * r.z + 6.28 * r.w) * mix(0.1, 1.5, r.x),
                  sin(uTime * r.y + 6.28 * r.x) * mix(0.1, 1.5, r.w),
                  sin(uTime * r.w + 6.28 * r.y) * mix(0.1, 1.5, r.z));
  vec3 world = uRot * pos + bob;
  // drift forward: depth wraps over the field's length, fading in at the back
  float span = uSpread * 20.0 + 3.0;
  float k = mod(r.y * span + bob.z + uTravel, span);
  world.z = k - span * 0.5;
  float edge = smoothstep(0.0, span * 0.1, k);
  vec3 view = world - vec3(0.0, 0.0, uCamera);
  float dist = length(view), ahead = -view.z;
  if (ahead < 0.1 || ahead > 100.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  edge *= smoothstep(1.0, 4.0, ahead);                     // and out just before reaching the camera
  vec2 ndc = vec2(view.x * FOCAL / uAspect, view.y * FOCAL) / ahead;
  vec2 screen = (ndc * 0.5 + 0.5) * uView;

  float diameter = uSize * (1.0 + uRand * (r.x - 0.5)) / dist;
  float device = diameter * uRatio;
  float radius = max(diameter, 1.0 / uRatio) * 0.5;
  float coverage = min(1.0, device * device);              // sub-pixel dots dim rather than vanish
  float blur = uBlur * max(uFocus - dist, 0.0) / max(dist, 1.0);
  float halo = uGlow > 0.0 ? radius * 2.5 + 2.0 : 0.0;
  float extent = radius + blur + halo + 1.5;
  float twinkle = 1.0 - uTwinkle * 0.6 * (0.5 + 0.5 * sin(uTime * (6.0 + r.y * 14.0) + r.w * 40.0));
  float focus = radius / (radius + blur);

  vLocal = aCorner * extent;
  vRadius = radius; vBlur = blur; vHalo = halo; vSeed = r.y;
  vAlpha = min(1.0, coverage * twinkle) * edge * max(focus, 0.35);
  vColor = uPal[int(aPal + 0.5)];
  gl_Position = vec4((screen + aCorner * extent) / uView * 2.0 - 1.0, 0.0, 1.0);
}`;

  const PT_FS = `#version 300 es
precision highp float;
uniform float uGlow, uRatio, uTime;
in vec2 vLocal;
in float vRadius, vBlur, vAlpha, vHalo, vSeed;
in vec3 vColor;
out vec4 o;
void main() {
  float soft = vBlur + 0.7 / uRatio;
  float d = length(vLocal);
  float disc = 1.0 - smoothstep(vRadius - soft, vRadius + soft, d);
  float halo = vHalo > 0.0 ? exp(-d / (vHalo * 0.35)) * uGlow * 0.4 : 0.0;
  float a = clamp(disc + halo * (1.0 - disc), 0.0, 1.0) * vAlpha;
  if (a < 0.002) discard;
  vec2 uv = vLocal / max(vRadius * 2.0, 1e-4) + 0.5;
  vec3 c = clamp(vColor + 0.2 * sin(uv.yxx + uTime + vSeed * 6.28), 0.0, 1.0);   // a faint shimmer across each dot
  o = vec4(c * a, a);
}`;

  function particles(layer, canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: READABLE });
    if (!gl) return false;
    const prog = program(gl, PT_VS, PT_FS);
    if (!prog) return false;
    const U = {};
    for (const n of ['uRot', 'uPal', 'uView', 'uSpread', 'uTime', 'uCamera', 'uAspect', 'uRatio', 'uSize', 'uRand', 'uBlur', 'uFocus', 'uGlow', 'uTwinkle', 'uTravel']) U[n] = gl.getUniformLocation(prog, n);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const bufs = [0, 1, 2, 3].map(() => gl.createBuffer());
    const buf = (loc, data, size, divisor) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[loc]);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(loc, divisor);
    };
    buf(0, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(U.uCamera, PT.camera); gl.uniform1f(U.uFocus, PT.camera + 14);

    // the scatter: points in a unit sphere, four randoms each and a palette slot, from a seeded generator
    let N = 0;
    function scatter(count, seed, mix) {
      const mixSum = mix.reduce((a, b) => a + b, 0) || 1;
      let st = (seed * 7919 + 1) >>> 0;
      const rnd = () => { st = (st + 0x6d2b79f5) >>> 0; let t = st; t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const P = new Float32Array(count * 3), R = new Float32Array(count * 4), C = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        let x, y, z, l;
        do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; l = x * x + y * y + z * z; } while (l > 1 || l === 0);
        const s = Math.cbrt(rnd());
        P.set([x * s, y * s, z * s], i * 3);
        R.set([rnd(), rnd(), rnd(), rnd()], i * 4);
        let pick = rnd() * mixSum, slot = 0;
        while (slot < 2 && pick >= mix[slot]) { pick -= mix[slot]; slot++; }
        C[i] = slot;
      }
      buf(1, P, 3, 1); buf(2, R, 4, 1); buf(3, C, 1, 1);
      N = count;
    }

    // this tile's settings, read again when the stage's data attributes change; a new count, seed or colour mix
    // scatters the dots afresh, the rest only updates uniforms
    let S = null, scattered = '', applied = -1;
    function apply() {
      applied = rev;
      S = {
        count: Math.max(0, Math.round(opt('ptCount', PT.count))), spread: opt('ptSpread', PT.spread), size: opt('ptSize', PT.size),
        rand: opt('ptRand', PT.rand), speed: opt('ptSpeed', PT.speed), drift: opt('ptDrift', PT.drift), glow: opt('ptGlow', PT.glow),
        twinkle: opt('ptTwinkle', PT.twinkle), dof: opt('ptDof', PT.dof), seed: opt('ptSeed', 1),
      };
      const mix = (stage.dataset.ptMix || '1,1,1').split(',').map((n) => Math.max(0, Number(n) || 0)).concat(0, 0, 0).slice(0, 3);
      const key = [S.count, S.seed, mix].join('|');
      if (key !== scattered) { scattered = key; scatter(S.count, S.seed, mix); }
      gl.uniform1f(U.uSpread, S.spread); gl.uniform1f(U.uSize, S.size); gl.uniform1f(U.uRand, S.rand);
      gl.uniform1f(U.uBlur, S.dof * 14); gl.uniform1f(U.uGlow, S.glow); gl.uniform1f(U.uTwinkle, S.twinkle);
    }
    apply();

    let W = 0, H = 0;
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = w; H = h;
      const ratio = Math.min(1.5, density(W, H));            // soft dots: 1.5 device px per CSS px is plenty
      canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uView, W, H); gl.uniform1f(U.uAspect, W / H); gl.uniform1f(U.uRatio, canvas.width / W);
    };

    // colours: the tile's own, or the tone's three (eased with the tone)
    const own = stage.dataset.ptColors && stage.dataset.ptColors.split(',').map((h) => parse('#' + h.replace('#', '')));

    let clock = 0, spin = 0, travel = 0, last = 0;
    const j = job({ layer, canvas, fps: 60, animated: !still, ground: true, free() { canvas.width = canvas.height = 1; W = H = 0; last = 0; }, run(now) {
      if (applied !== rev) apply();
      size();
      if (!W) return;
      const dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1000)) : 1 / 60;
      last = now;
      clock += dt * S.speed; spin += dt * S.speed * 0.6; travel += dt * S.drift * 6;
      const pal = own || Tone.at().pt;
      // a slow sway about x and y and a steady turn about z
      const el = clock * 1000, ax = Math.sin(el * 0.0002) * 0.1, ay = Math.cos(el * 0.0005) * 0.15, az = spin;
      const [sx, cx, sy, cy, sz, cz] = [Math.sin(ax), Math.cos(ax), Math.sin(ay), Math.cos(ay), Math.sin(az), Math.cos(az)];
      gl.uniformMatrix3fv(U.uRot, false, [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz,
        -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx]);
      gl.uniform3fv(U.uPal, pal.flat().map((v) => v / 255));
      gl.uniform1f(U.uTime, clock); gl.uniform1f(U.uTravel, travel);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
    } });
    new ResizeObserver(() => { j.dirty = true; wake(); }).observe(canvas);
    return true;
  }

  /* ── Banknote ──────────────────────────────────────────────────────────────────────────────────────────────────
   * The engraved line work of a banknote: very fine rings round a centre, light ink on a dark ground, whose weight swells
   * and thins with a broad tone field so bright and dark ribbons wind through the line work (engraving halftone: at a
   * fixed spacing, the share of it each line covers is the tone; in intaglio a wider line is a deeper cut, holding more
   * ink). Drawn per pixel on WebGPU (vgpu): each pixel finds its distance to the nearest ring in screen px and covers
   * itself box-filtered, so lines stay crisp at any weight; where they come closer than ~3 px they ease to their average
   * rather than alias.
   *   - Rings: a centre (data-bn-x / -y, % of the tile), an integer number of spiral starts (twist: 0 is plain rings, n
   *     turns them into an n-start spiral, like a record's groove) and rosette waves (lobes round each ring, rosette their
   *     depth in spacings), as on a guilloché lathe. One or two further centres (centres, spread apart, strength under)
   *     print fine rings of their own first, in the line colour, beating against the engraving into moiré as a
   *     banknote's offset underprint does.
   *   - Tone: ribbons (how many) winding out from the centre on a log spiral (swirl), bent by slow noise (turbulence),
   *     their edges soft or hard (contrast), drawn out along an angle (stretch); scale sizes the field against the tile.
   *     They turn slowly (speed). Over them, swirls (amount) as under the reference's line work: bands nested round their
   *     own centre (sx, sy), crowding on one side (lean, degrees) into crescents (offset), winding into a spiral (arms),
   *     each lit crisply at its outer edge (edge) and fading inwards. Underlay prints the tone faintly under the lines.
   *   - Print: the ink's texture (ragged edges, small voids, a slow mottle), its spread into the paper, and a second plate
   *     of lighter ink over the light ribbons printed a little out of register (misreg, CSS px), which reads as light
   *     catching the raised ink's edge.
   * Colours: the ink runs from the tone's --wv-lo through --wv-mid to --wv-hi with the tone field, the second plate is
   * --wv-hi, the underprint --lw-c, and the paper is the stage's ink lifted a touch towards --wv-deep; --wv-k dims it.
   * The defaults are PRESETS.banknote (above); each frame can set any of them on .stage as data-bn-* (data-bn-spacing,
   * data-bn-thin, …; the Background Lab sets them all). Spacing and widths are CSS px.
   * vgpu is an ES module and this is a classic script, so it comes in by dynamic import() the first time the layer
   * shows (the same pinned build the other vgpu frames load); until the device is ready the layer is plain ink, then
   * fades in. Without WebGPU, static rings stand in. */
  const VGPU = 'https://cdn.jsdelivr.net/npm/vgpu@0.6.0/+esm';
  const PREPARE = 'https://cdn.jsdelivr.net/npm/@vgpu/wgsl@0.6.0/prepare/+esm';

  const BN_WGSL = /* wgsl */`
struct P {
  view: vec4f,    // canvas w, h (device px); device px per CSS px; frame number (for the dither)
  ring: vec4f,    // line spacing, thinnest and thickest line (device px); spiral starts
  rose: vec4f,    // rosette waves round each ring, their depth (spacings); further ring sets (0-2), their strength
  c01: vec4f,     // the first centre, the second (device px, from the top left)
  c2m: vec4f,     // the third centre; the second plate's offset (device px)
  tone: vec4f,    // the tone field's unit (device px), contrast, swirl, ribbons
  tone2: vec4f,   // turbulence, the ribbons' turn now (rad), drift clock, stretch
  tone3: vec4f,   // the stretch's direction (cos, sin); the swirls' spiral arms, 0
  swirl: vec4f,   // the swirls' centre (device px); amount, edge
  swirl2: vec4f,  // bands per unit, offset, lean (rad), the unit (device px)
  ink: vec4f,     // texture, spread (device px), brightness, underlay
  paper: vec4f,   // the colours, linear
  lo: vec4f,
  mid: vec4f,
  hi: vec4f,
  under: vec4f,
}
@group(0) @binding(0) var<uniform> p: P;

const TAU = 6.2831853;

fn hash(i: vec2i) -> f32 {
  var v = bitcast<vec2u>(i) * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v = v ^ (v >> vec2u(16u));
  v.x += v.y * 1664525u;
  return f32(v.x) / 4294967296.0;
}
fn vnoise(x: vec2f) -> f32 {
  let i = vec2i(floor(x));
  let f = fract(x);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2i(1, 0)), u.x), mix(hash(i + vec2i(0, 1)), hash(i + vec2i(1, 1)), u.x), u.y);
}

// The rings round centre c, at q: x is the phase in lines (whole on a line's centre), y how many lines one px crosses
// there. The gradient is worked out rather than taken with fwidth: the angle jumps a whole turn on one side of the
// centre, and a spiral's phase with it, which fwidth would see as a seam (and fwidth is ~40% off on diagonals)
fn ring(q: vec2f, c: vec2f) -> vec2f {
  let d = q - c;
  let r = max(length(d), 1e-3);
  let th = atan2(d.y, d.x);
  let s = p.ring.x;
  let k = p.rose.x;
  // rosette: each ring waves k times round, depth a, the waves growing in over the first few rings
  let e = r + 6.0 * s;
  let a = p.rose.y * s;
  let sw = sin(k * th);
  let ph = (r + a * sw * r / e) / s + p.ring.w * th / TAU;
  let dr = 1.0 + a * sw * 6.0 * s / (e * e);                        // d/dr of the waved radius
  let dq = (a * (r / e) * k * cos(k * th) / s + p.ring.w / TAU) / r;  // (1/r) d/dtheta of the phase
  return vec2f(ph, sqrt(dr * dr / (s * s) + dq * dq));
}
fn dist(rg: vec2f) -> f32 { return abs(fract(rg.x + 0.5) - 0.5) / rg.y; }   // px to the nearest line's centre
// How much of this pixel a line w px wide covers at distance d (px): the line seen through a box f px wide (the pixel,
// widened by the ink's spread), so its edges soften as the ink spreads while the ink it holds stays the same; where
// lines come closer than ~3 px (g lines per px) it eases to their average, so they never alias into a moiré of their own
fn cover(d: f32, g: f32, w: f32, f: f32) -> f32 {
  let c = clamp((min(d + 0.5 * w, 0.5 * f) - max(d - 0.5 * w, -0.5 * f)) / f, 0.0, 1.0);
  return mix(c, min(w * g, 1.0), smoothstep(0.22, 0.45, g));
}
// The ink's colour along the tone: a dim low in the dark ribbons, the mid, the highlight in the light ones. It stays
// fairly strong throughout: the tone is mostly carried by how wide the lines are, as in an engraving (a gold dimmed
// as a whole turns olive)
fn ramp(t: f32) -> vec3f {
  return mix(mix(p.lo.rgb * 0.45, p.mid.rgb * 0.8, smoothstep(0.0, 0.6, t)), p.hi.rgb, smoothstep(0.55, 1.0, t));
}
fn srgb(c: vec3f) -> vec3f {
  return select(1.055 * pow(c, vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308));
}

@fragment fn fs_main(@builtin(position) pos: vec4f, @location(0) uv: vec2f) -> @location(0) vec4f {
  let q = pos.xy;
  let k = p.view.z;
  let t = p.tone2.z;

  // The tone the lines carry (0 dark, 1 light). First the broad light: ribbons winding out from the first centre on a
  // log spiral, bent by slow noise, with broad patches lifted and sunk; stretched out along a direction if asked (the
  // field squeezed across it, so its ribbons draw out into long ellipses)
  let u0 = (q - p.c01.xy) / p.tone.x;
  let sd = p.tone3.xy;
  let along = dot(u0, sd);
  let u = u0 + sd * (along / max(p.tone2.w, 0.05) - along);
  let th = atan2(u.y, u.x);
  let bend = vnoise(u * 1.4 + vec2f(t * 0.11, -t * 0.07)) + 0.5 * vnoise(u * 2.9 + vec2f(7.3 - t * 0.09, 7.3 + t * 0.13)) - 0.75;
  let psi = p.tone.w * (th - p.tone2.y) - p.tone.z * TAU * log(length(u) + 0.3) + p.tone2.x * 5.0 * bend;
  let lift = (vnoise(u * 0.8 + vec2f(3.1, 1.7 + t * 0.05)) - 0.5) * p.tone2.x * 0.5;
  // (the light ribbons a little narrower than the dark ones, as in the print)
  let T0 = clamp(0.5 + 0.5 * tanh(p.tone.y * 1.6 * (sin(psi) - 0.2)) / tanh(1.6) + lift, 0.0, 1.0);

  // Then the swirls under the reference's line work: bands nested round their own centre, each a circle whose centre
  // sits further off the more it's grown (offset), so they crowd on one side (lean, turning slowly with the ribbons)
  // and open out into crescents on the other; with spiral arms they wind into one another like a vortex. Each band is
  // lit at its outer edge, crisply, and fades into shadow towards the inside, where the band within lies over it. The
  // bands drift slowly outwards and wobble with the turbulence. They shade the broad light (amount)
  let sw = (q - p.swirl.xy) / p.swirl2.w;
  let r = length(sw);
  let ko = p.swirl2.y;
  let a = p.swirl2.z + p.tone2.y;
  let dk = dot(sw, vec2f(cos(a), sin(a))) * ko;
  let R = (sqrt(dk * dk + (1.0 - ko * ko) * r * r) - dk) / (1.0 - ko * ko);   // the radius of the band circle through here
  let phi0 = R * p.swirl2.x + p.tone2.x * 0.8 * bend - t * 0.5;
  // the arms' part of the phase jumps a whole number of bands where the angle wraps, so its rate is worked out
  let gR = length(vec2f(dpdx(phi0), dpdy(phi0)));
  let ga = p.tone3.z / (TAU * max(r * p.swirl2.w, 1.0));
  let phi = phi0 + p.tone3.z * atan2(sw.y, sw.x) / TAU;
  let gphi = sqrt(gR * gR + ga * ga);
  let sb = fract(phi);
  let lit = pow(sb, 1.4) * smoothstep(0.0, clamp(max(1.5 * gphi, 0.35 * p.swirl.w), 1e-4, 0.5), 1.0 - sb);
  let T = clamp(T0 * mix(1.0, 0.15 + 1.1 * lit, p.swirl.z), 0.0, 1.0);

  // Ink: ragged edges, small voids where it didn't take, a fine grain through it and a slow mottle in how heavily it
  // printed (sized in CSS px)
  let cq = q / k;
  let tex = p.ink.x;
  let rag = (vnoise(cq * 0.5) - 0.5) * tex * 1.6 * k;
  let gap = smoothstep(0.55, 0.9, vnoise(cq * 0.9 + 17.0)) * tex;
  let mottle = (1.0 - tex * 0.5 * vnoise(cq * 1.7 + 5.0)) * (1.0 - tex * 0.35 * vnoise(cq / 45.0 + 3.0));

  // The line's width: thin in the dark, thick in the light, ragged by the ink
  let w = clamp(mix(p.ring.y, p.ring.z, T) + rag, 0.0, 0.94 * p.ring.x);
  let f = 1.0 + 2.0 * p.ink.y;

  // The key plate (the engraving): each line a ridge of ink, its crown catching a little more light than its flanks.
  // Then a second plate of lighter ink over the light ribbons, a little out of register
  let r0 = ring(q, p.c01.xy);
  let d0 = dist(r0);
  let key = cover(d0, r0.y, w, f) * (1.0 - gap);
  let crown = 1.0 - 0.4 * smoothstep(0.0, 1.0, d0 / (0.5 * w + 0.5 * f));
  let r1 = ring(q - p.c2m.zw, p.c01.xy);
  let lite = cover(dist(r1), r1.y, w * 0.6, f) * smoothstep(0.4, 1.0, T) * (1.0 - gap);

  // Fine rings round the other centres, printed first: where they cross the engraving they beat into moiré
  var under = 0.0;
  if (p.rose.z > 0.5) { let r2 = ring(q, p.c01.zw); under = cover(dist(r2), r2.y, p.ring.y, f); }
  if (p.rose.z > 1.5) { let r3 = ring(q, p.c2m.xy); under = max(under, cover(dist(r3), r3.y, p.ring.y, f)); }

  let b = p.ink.z;
  var col = p.paper.rgb;
  // Underlay: the swirls themselves printed faintly under everything, so the paper between the lines lightens in the
  // light bands and the shading reads as one image beneath the line work
  let inkc = ramp(T);
  col += inkc * (b * mottle * p.ink.w * 0.3 * T * T);
  col = mix(col, p.under.rgb * (b * mottle), under * p.rose.w);
  col = mix(col, inkc * (b * mottle * crown), key);
  col = mix(col, p.hi.rgb * (b * mottle), lite * 0.55);

  // to sRGB, with a dither so the dark ground doesn't band
  let n = hash(vec2i(q) + vec2i(i32(p.view.w) * 7919, 0));
  return vec4f(srgb(max(col, vec3f(0.0))) + (n - 0.5) / 255.0, 1.0);
}`;

  // Static rings for a browser without WebGPU
  function ringsSVG() {
    let c = '';
    for (let r = 7; r < 1100; r += 9) c += `<circle cx="800" cy="460" r="${r}"/>`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1.2">${c}</svg>`;
  }

  function banknote(layer, canvas) {
    if (!navigator.gpu) return false;
    let V = null, gpu = null, surf = null, fx = null, ready = false;
    const lin = (c) => c.map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    const INK = lin(parse(getComputedStyle(stage).getPropertyValue('--ink') || '#0a0a09'));

    // this tile's settings (data-bn-*, else the defaults; bnSpacing → S.spacing), read again when the stage's data
    // attributes change
    const BN = PRESETS.banknote;
    let S = null, applied = -1;
    const apply = () => {
      applied = rev;
      S = {};
      for (const k in BN) S[k[2].toLowerCase() + k.slice(3)] = opt(k, BN[k]);
      j.animated = !still && S.speed !== 0;                  // with no flow it's a still: drawn only when something changes
    };

    let cssW = 0, cssH = 0, px = 1;
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || (w === cssW && h === cssH)) return;
      cssW = w; cssH = h; px = density(w, h);
      surf.resize([Math.max(2, Math.round(w * px)), Math.max(2, Math.round(h * px))]);
    };
    let t = 0, last = 0, frame = 0;
    const j = job({ layer, canvas, fps: 30, animated: !still, ground: false,
      free() { if (surf) surf.resize([2, 2]); cssW = cssH = 0; last = 0; },
      run(now) {
        if (!ready) return;
        if (applied !== rev) apply();
        size();
        if (!cssW) return;
        const T = Tone.at(), dt = last ? Math.min(.1, Math.max(0, (now - last) / 1000)) : 0;
        last = now; t += dt * S.speed;
        const W = canvas.width, H = canvas.height, D = Math.PI / 180;
        // the tone field's unit: the tile's height, or 0.6 of its width if that's larger (as the line waves' pattern)
        const unit = Math.max(cssH, cssW * .6) * px * Math.max(.05, S.scale);
        const cx = S.x / 100 * W, cy = S.y / 100 * H, sp = S.spread / 100 * Math.min(W, H);
        const at = (a) => [cx + sp * Math.cos(a * D), cy + sp * Math.sin(a * D)];
        const s = Math.max(1, S.spacing) * px, b = S.bright * T.k, tt = t + S.seed, deep = lin(T.deep);
        fx.set({ p: {
          view: [W, H, px, frame++ % 65536],
          ring: [s, Math.max(0, S.thin) * px, Math.max(0, S.thick) * px, Math.round(S.twist)],
          rose: [Math.round(S.lobes), S.rosette, Math.round(Math.min(3, Math.max(1, S.centres))) - 1, S.under],
          c01: [cx, cy, ...at(-30)],
          c2m: [...at(90), S.misreg * px * Math.cos(35 * D), S.misreg * px * Math.sin(35 * D)],
          tone: [unit, S.contrast, S.swirl, Math.round(S.ribbons)],
          tone2: [S.turbulence, tt, tt, S.stretch],
          tone3: [Math.cos(S.angle * D), Math.sin(S.angle * D), Math.round(S.arms), 0],
          swirl: [S.sx / 100 * W, S.sy / 100 * H, Math.min(1, Math.max(0, S.swirls)), Math.min(1, Math.max(0, S.edge))],
          swirl2: [Math.max(0, S.bands), Math.min(.9, Math.max(0, S.offset)), S.lean * D, Math.max(cssH, cssW * .6) * px],
          ink: [S.ink, S.bleed * px, b, S.underlay],
          paper: [...INK.map((v, i) => v + deep[i] * .015 * T.k), 0],
          lo: [...lin(T.lo), 0], mid: [...lin(T.mid), 0], hi: [...lin(T.hi), 0], under: [...lin(T.lw), 0],
        } });
        V.frame(gpu, (f) => f.pass(surf, fx));
        if (!canvas.classList.contains('on')) canvas.classList.add('on');   // fades in on its first frame
      } });
    new ResizeObserver(() => { j.dirty = true; wake(); }).observe(canvas);

    Promise.all([import(VGPU), import(PREPARE)]).then(async ([lib, { prepareShader }]) => {
      V = lib;
      gpu = await V.init();
      gpu.onError((err) => console.error('[banknote]', err));
      surf = V.surface(gpu, canvas, { size: [2, 2], autoResize: false, alphaMode: 'opaque', label: 'banknote' });
      fx = V.effect(gpu, prepareShader(BN_WGSL), { label: 'banknote' });
      ready = true; j.ground = true; j.dirty = true;
      frostSync();                                            // the frosted glass can read it now
      wake();
    }).catch((err) => {                                       // no adapter (or the CDN failed): the static rings
      console.warn('[banknote] WebGPU unavailable, showing static rings:', err && err.message);
      j.animated = false;
      layer.innerHTML = '<div class="base">' + ringsSVG() + '</div>';
    });
    return true;
  }

  // ── Building the layers, each the first time it shows ──
  unbuilt.set(layers.glow, (el) => { el.innerHTML = '<canvas class="soft"></canvas>'; softLayer(el, el.firstChild, GLOW, true); });
  unbuilt.set(layers.spot, (el) => { el.innerHTML = '<canvas class="soft"></canvas>'; softLayer(el, el.firstChild, SPOT, true); });
  unbuilt.set(layers.lines, (el) => {
    el.innerHTML = '<canvas class="soft"></canvas><canvas class="lw"></canvas>';
    softLayer(el, el.firstChild, ENGRAVE_GLOW, false);
    const lw = el.querySelector('canvas.lw');
    if (!lineWaves(el, lw)) { lw.remove(); el.insertAdjacentHTML('beforeend', '<div class="base">' + wavesSVG() + '</div>'); }
  });
  unbuilt.set(layers.particles, (el) => {                     // without WebGL 2 the ground just stays plain
    el.innerHTML = '<canvas class="pt"></canvas>';
    if (!particles(el, el.firstChild)) el.innerHTML = '';
  });
  unbuilt.set(layers.banknote, (el) => {
    el.innerHTML = '<canvas class="bn"></canvas>';
    if (!banknote(el, el.firstChild)) el.innerHTML = '<div class="base">' + ringsSVG() + '</div>';
  });

  /* ── Film grain ────────────────────────────────────────────────────────────────────────────────────────────────
   * The stage's grain layers jitter on this clock instead of their CSS animation, so their moves land on the frames
   * the ground draws anyway and add none of their own. As CSS (steps(6) on each of the five keyframe segments) each
   * grain layer changed the whole tile 25 or 37.5 times a second, out of step with everything else, and every change
   * re-ran the glass over it. Same keyframes and steps as @keyframes grain in stage.css. */
  const GRAIN = [[0, 0], [-3, 2], [2, -3], [-2, -1], [3, 3], [0, 0]];
  const grains = still ? [] : [...stage.querySelectorAll(':scope > .grain')]
    .map((el) => ({ el, dur: (parseFloat(getComputedStyle(el).animationDuration) || 1.2) * 1000, at: '' }));
  if (grains.length) {
    stage.classList.add('js-grain');                         // stage.css: the CSS animation stops
    job({ layer: grains[0].el, fps: 30, animated: true, run() {
      const t = performance.now();
      for (const g of grains) {
        const p = ((t / g.dur) % 1) * 5, i = Math.floor(p), f = Math.floor((p - i) * 6) / 6, a = GRAIN[i], b = GRAIN[i + 1];
        const v = `translate(${(a[0] + (b[0] - a[0]) * f).toFixed(2)}%, ${(a[1] + (b[1] - a[1]) * f).toFixed(2)}%)`;
        if (v !== g.at) { g.at = v; g.el.style.transform = v; }
      }
    } });
  }

  /* ── Frost ─────────────────────────────────────────────────────────────────────────────────────────────────────
   * Frosted glass without backdrop-filter. A backdrop-filter re-reads and re-filters everything behind the glass each
   * time anything there changes (this ground, 30 to 60 times a second, and the grain), which held the Accounts page to
   * 10-20 fps on a 5K screen (PERF-RESEARCH.md). Instead a frame hands its glass elements to Ground.frost(): each gets
   * a small canvas of its own (prepended, placed by the frame's CSS under the glass's tint) painted from a low-res
   * snapshot of this ground: the ground canvases that show, at their opacities, over the stage colour, with a little
   * lift for the grain and the vignette's shade, then blurred, saturated and brightened as the backdrop-filter did.
   * Each ground canvas is copied small right after it draws (a WebGL canvas can only be read in the frame it was
   * drawn); the snapshot is put together from those copies on the ground's frames, at most 30 a second, and the glass
   * is repainted after each snapshot and whenever it moves (Ground.moved(), a resize).
   *   const canvas = Ground.frost(el, { blur: 6, saturate: 1.6, brightness: 1.06 });   // blur in el's own CSS px
   *
   * Ground.backdrop() hands the same snapshot, unblurred and sharper, to a glass that renders itself (the liquid glass,
   * assets/liquid-glass.js): onsnap(canvas, stageRect) runs right after each new snapshot, onmove() after Ground.moved().
   * Its scale (snapshot px per CSS px) can change while it runs; the snapshot is made at the largest scale anyone asks
   * for, and never more than about 3 MP (the liquid glass shows the ground sharp, so it asks for the screen's px).
   *   const b = Ground.backdrop({ scale: .75, onsnap(canvas, rect) {…}, onmove() {…} });   b.scale = .5;   b.release(); */
  const SNAP = 1 / 4;                                        // frost px per CSS px: it's all blurred
  const VIGNETTE = /radial-gradient\(([\d.]+)% ([\d.]+)% at ([\d.]+)% ([\d.]+)%,.*?\)\s*([\d.]+)%,\s*rgba\(0, 0, 0, ([\d.]+)\)\s*100%\)/;
  const wanted = () => frost.hosts.length > 0 || frost.backs.length > 0;
  // snapshot px per CSS px: the frost's quarter, or more for a backdrop that asks for it
  function snapScale() {
    let k = SNAP;
    for (const b of frost.backs) k = Math.max(k, b.scale || SNAP);
    const area = stage.clientWidth * stage.clientHeight;
    return Math.max(SNAP, Math.min(k, area ? Math.sqrt(3e6 / area) : k));
  }
  const snapSize = (k = snapScale()) => [Math.max(2, Math.round(stage.clientWidth * k)), Math.max(2, Math.round(stage.clientHeight * k))];
  function frostCache(canvas) {                              // a ground canvas has just drawn: keep a small copy of it
    const s = wanted() && frost.sources.find((x) => x.c === canvas);
    if (!s || canvas.width < 2) return;
    if (s.direct) { s.ready = true; return; }                // a 2D canvas keeps its drawing: read it as it is
    const [sw, sh] = snapSize();
    if (s.cache.width !== sw || s.cache.height !== sh) { s.cache.width = sw; s.cache.height = sh; }
    s.ctx.globalCompositeOperation = 'copy'; s.ctx.imageSmoothingQuality = 'high';   // averages fine lines rather than skipping them
    s.ctx.drawImage(canvas, 0, 0, sw, sh);
    s.ready = true;
  }
  // a ground canvas's opacity as it shows (its own and its layer's), read at each snapshot: a layer can fade in after
  // it's been listed (the banknote's canvas does on its first frame), and a 0 then would leave it out for good
  const opacity = (el) => { let a = 1; for (let e = el; e && e !== stage; e = e.parentElement) a *= parseFloat(getComputedStyle(e).opacity); return a; };
  // what the ground is made of: read when the variant changes, not every frame
  function frostSync() {
    if (!wanted()) return;
    // the soft light is a 2D canvas, which keeps what it drew; only the WebGL / WebGPU layers need a copy made in their
    // frame
    frost.sources = [...stage.querySelectorAll(':scope > .waves canvas, :scope > .bgv canvas')]
      .filter((c) => showing(c) && showing(c.parentElement))
      .map((c) => {
        if (c.classList.contains('soft')) return { c, direct: true, ready: false };
        const cache = document.createElement('canvas'); return { c, cache, ctx: cache.getContext('2d'), ready: false };
      });
    frost.ink = getComputedStyle(stage).backgroundColor;
    const v = stage.querySelector(':scope > .vignette'), m = v && showing(v) && getComputedStyle(v).backgroundImage.match(VIGNETTE);
    frost.vig = m ? m.slice(1).map(Number) : null;           // [rx %, ry %, cx %, cy %, clear until %, shade at the rim]
    const g = stage.querySelector(':scope > .grain:not(.fine)');
    frost.lift = g && showing(g) ? parseFloat(getComputedStyle(g).opacity) * .45 : 0;   // white noise at ~45% on average
    frost.snapDirty = true;
    for (const j of jobs) if (j.ground && j.shown) j.dirty = true;   // draw the ground again, so it can be read
  }
  function snapshot() {
    if (!stage.clientWidth || !stage.clientHeight) return false;
    const k = snapScale(), [sw, sh] = snapSize(k);
    if (!frost.snap) { frost.snap = document.createElement('canvas'); frost.sctx = frost.snap.getContext('2d'); }
    const c = frost.snap, g = frost.sctx;
    if (c.width !== sw || c.height !== sh) { c.width = sw; c.height = sh; }
    frost.k = k;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    g.imageSmoothingQuality = 'high';
    g.fillStyle = frost.ink; g.fillRect(0, 0, sw, sh);
    for (const s of frost.sources) {
      const a = s.ready ? opacity(s.c) : 0;
      if (a > 0) { g.globalAlpha = Math.min(1, a); g.drawImage(s.direct ? s.c : s.cache, 0, 0, sw, sh); }
    }
    g.globalAlpha = 1;
    if (frost.lift) {
      g.globalCompositeOperation = 'screen'; g.fillStyle = `rgba(255,255,255,${frost.lift.toFixed(3)})`; g.fillRect(0, 0, sw, sh);
      g.globalCompositeOperation = 'source-over';
    }
    if (frost.vig) {                                          // the CSS radial-gradient, in a space where its ellipse is a unit circle
      const [rx, ry, cx, cy, clear, shade] = frost.vig;
      g.setTransform(rx / 100 * sw, 0, 0, ry / 100 * sh, cx / 100 * sw, cy / 100 * sh);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      gr.addColorStop(clear / 100, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${shade})`);
      g.fillStyle = gr; g.fillRect(-3, -3, 6, 6);
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    return true;
  }
  function paintFrost(h, s) {
    const c = h.canvas;
    if (!c.isConnected || !(c.checkVisibility ? c.checkVisibility({ visibilityProperty: true }) : c.offsetParent)) return;
    const r = h.el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.bottom < s.top || r.top > s.bottom || r.right < s.left || r.left > s.right) return;
    const W = Math.max(1, Math.round(r.width * SNAP)), H = Math.max(1, Math.round(r.height * SNAP));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const o = h.opt, b = (o.blur || 0) * (h.el.currentCSSZoom || 1) * SNAP, pad = Math.ceil(b * 3) + 1, g = h.ctx;
    const k = frost.k / SNAP;                                 // snapshot px per frost px (1 unless a backdrop wants more)
    g.globalCompositeOperation = 'copy';
    g.filter = `blur(${b.toFixed(2)}px) saturate(${o.saturate ?? 1}) brightness(${o.brightness ?? 1})`;
    g.drawImage(frost.snap, ((r.left - s.left) * SNAP - pad) * k, ((r.top - s.top) * SNAP - pad) * k, (W + 2 * pad) * k, (H + 2 * pad) * k,
      -pad, -pad, W + 2 * pad, H + 2 * pad);
    g.filter = 'none';
  }
  function frostTick(now, drew) {
    if (!wanted()) return;
    // a fresh snapshot when the ground drew this frame, or right away when nothing it would wait for is going to draw
    const ready = frost.sources.every((s) => s.ready), waiting = !ready && jobs.some((j) => j.ground && wants(j));
    let fresh = false;
    if (((drew && ready) || (frost.snapDirty && !waiting)) && now - frost.snapLast >= 1000 / 30 - 4 && snapshot()) {
      frost.snapLast = now; frost.snapDirty = false; frost.hostsDirty = true; fresh = true;
    }
    if (frost.hostsDirty && frost.snap) {
      frost.hostsDirty = false;
      const s = stage.getBoundingClientRect();
      for (const h of frost.hosts) paintFrost(h, s);
      if (fresh) for (const b of frost.backs) b.onsnap && b.onsnap(frost.snap, s);
    }
  }
  function frostPending() { return wanted() && (frost.hostsDirty || frost.snapDirty); }
  window.Ground = {
    frost(el, opt = {}) {
      const c = document.createElement('canvas');
      c.className = 'frost'; c.setAttribute('aria-hidden', 'true');
      el.prepend(c);
      frost.hosts.push({ el, canvas: c, ctx: c.getContext('2d'), opt });
      (frost.ro = frost.ro || new ResizeObserver(() => { frost.hostsDirty = true; wake(); })).observe(el);
      if (frost.hosts.length + frost.backs.length === 1) frostSync();
      frost.hostsDirty = true;
      wake();
      return c;
    },
    backdrop(opt = {}) {
      const b = { scale: SNAP, ...opt };
      frost.backs.push(b);
      if (frost.hosts.length + frost.backs.length === 1) frostSync();
      // a new scale is picked up by the next snapshot; one is made now so the consumer doesn't wait for the ground
      b.refresh = () => { frost.snapDirty = true; wake(); };
      b.release = () => { const i = frost.backs.indexOf(b); if (i >= 0) frost.backs.splice(i, 1); };
      b.refresh();
      return b;
    },
    moved() {
      if (frost.hosts.length) frost.hostsDirty = true;
      for (const b of frost.backs) b.onmove && b.onmove();
      wake();
    },
  };

  // ── Which variant ── A frame whose stage sets its own data-bg in the markup (the Background Lab), or a ?bg= in its
  // URL, keeps that one and ignores the page's switcher; the frame may still change data-bg itself
  function apply(v) { stage.dataset.bg = VARIANTS.includes(v) ? v : 'glow'; }
  new MutationObserver(syncShown).observe(stage, { attributes: true, attributeFilter: ['data-bg'] });
  const pinned = new URLSearchParams(location.search).get('bg') || stage.getAttribute('data-bg');
  let saved = null;
  if (!pinned) try { saved = localStorage.getItem(KEY); } catch (e) { /* storage blocked: keep the default */ }
  apply(pinned || saved);
  syncShown();
  if (pinned) return;

  const bus = window.FX && FX.bus();
  if (bus) bus.addEventListener('message', (e) => { if (e.data && e.data.type === 'bg') apply(e.data.v); });
  addEventListener('storage', (e) => { if (e.key === KEY) apply(e.newValue); });
})();
