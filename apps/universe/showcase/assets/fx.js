// Shared ambient effects: sparkles and drifting motes.
(function () {
  // Deterministic random so every load looks the same (useful when recording).
  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  // Warm gold → neutral grey, as in the Slash marketing backdrops
  // Colours sampled from the Figma Blog Thumbnails light recipe (node 7:27), plus a neutral
  const DUST = ['#dcc894', '#ebd08a', '#e2be5d', '#ede0c0', '#ebd490', '#dcc894', '#9a958b'];

  // Round specks + soft bokeh. Slow: 40–80s drifts, 9–16s fades.
  // `area` is [x0, y0, x1, y1] in 0..1; `bias` pulls specks toward a point (e.g. a light source).
  function dust(root, { count = 22, bokeh = 6, seed = 3, area = [0, 0, 1, 1], bias = null, pull = .3 } = {}) {
    const r = rng(seed);
    const place = () => {
      let x = area[0] + r() * (area[2] - area[0]);
      let y = area[1] + r() * (area[3] - area[1]);
      if (bias) { const k = r() * pull; x += (bias[0] - x) * k; y += (bias[1] - y) * k; }
      return [x * 100, y * 100];
    };
    for (let i = 0; i < count + bokeh; i++) {
      const big = i >= count;
      const el = document.createElement('i');
      el.className = 'dust' + (big ? ' bokeh' : '');
      const [x, y] = place();
      const s = big ? 30 + r() * 34 : 3 + r() * r() * 7;      // most specks are small, a few larger
      const c = DUST[(r() * DUST.length) | 0];
      const o = big ? .14 + r() * .16 : .4 + r() * .5;
      const d = 40 + r() * 40, b = 9 + r() * 7;
      const ang = -Math.PI / 2 + (r() - .5) * 1.4, len = 30 + r() * 70;  // mostly upward, gently
      el.style.cssText = `left:${x}%;top:${y}%;--s:${s}px;--c:${c};--o:${o.toFixed(2)};--d:${d}s;--b:${b}s;--delay:${(-r() * d).toFixed(1)}s;` +
        `--dx:${(Math.cos(ang) * len).toFixed(1)}px;--dy:${(Math.sin(ang) * len).toFixed(1)}px;--blur:${(5 + r() * 6).toFixed(1)}px`;
      root.appendChild(el);
    }
  }

  const ease = {
    inOutCubic: (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    inOutQuint: (t) => (t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2),
  };

  const shaftHTML = '<i class="s1"></i><i class="s2"></i><i class="s3"></i>';
  const flareHTML = '<i class="f1"></i><i class="f2"></i><i class="f3"></i><i class="f4"></i><i class="line"></i>';

  // Keep a shaft aimed at a flare that sits on a moving surface.
  function aim(shaft, flare, stage) {
    const s = stage.getBoundingClientRect(), f = flare.getBoundingClientRect();
    shaft.style.setProperty('--x', (f.left - s.left) + 'px');
    shaft.style.setProperty('--y', (f.top - s.top) + 'px');
  }

  // A frame's animation loop: calls fn(now) once per screen frame, at most `fps` times a second (60 by default, so a
  // 120 Hz screen doesn't redraw the demo, and the glass over it, twice as often for no visible gain; the slack lets a
  // 60 Hz screen keep every frame), and not at all while the tile is scrolled out of view or the page is hidden.
  // Every frame's state is a function of the clock, so skipped frames lose nothing. Pass fps = Infinity to run on
  // every screen frame, for motion that should be as fluid as the screen allows and is cheap when at rest.
  // fn can return how many ms nothing will change for (a card at rest, a list between glides): the loop then sleeps,
  // asking for no frames at all, and wakes a couple of frames early so the next movement starts on time. The returned
  // wake() cuts a sleep short, for changes the clock can't foresee (a new shared epoch, a resize).
  function loop(fn, fps = 60) {
    const gap = 1000 / fps - 4, EARLY = 34;
    let last = -1e9, raf = 0, timer = 0, inView = true;
    const tick = (now) => {
      raf = 0;
      if (now - last >= gap) {
        last = now;
        const rest = fn(now);
        if (rest > EARLY * 2) { timer = setTimeout(() => { timer = 0; go(); }, rest - EARLY); return; }
      }
      go();
    };
    function go() {
      if (!inView || document.hidden) { cancelAnimationFrame(raf); clearTimeout(timer); raf = timer = 0; return; }
      if (!raf && !timer) raf = requestAnimationFrame(tick);
    }
    function wake() { clearTimeout(timer); timer = 0; go(); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { inView = es[es.length - 1].isIntersecting; go(); }).observe(document.documentElement);
    }
    document.addEventListener('visibilitychange', go);
    addEventListener('resize', wake);
    go();
    return wake;
  }

  // The grid page's own channel. Frames talk only to their neighbours on the same page (the shared clocks, the
  // balance card's width), never to another tab or copy of the showcase on the same site, which would otherwise take
  // over their clocks. A frame opened on its own gets a channel to itself. A frame inside a frame (the New Invoice
  // page on the laptop's screen) finds the page's channel further up.
  let busName = null;
  try { for (let w = window; !busName && w !== w.parent; ) { w = w.parent; busName = w.SHOWCASE_BUS || null; } } catch (e) { /* framed by another site */ }
  busName = busName || 'slash-showcase:' + Math.random().toString(36).slice(2);
  const bus = () => ('BroadcastChannel' in window ? new BroadcastChannel(busName) : null);

  window.FX = { dust, rng, ease, shaftHTML, flareHTML, aim, loop, bus };
})();
