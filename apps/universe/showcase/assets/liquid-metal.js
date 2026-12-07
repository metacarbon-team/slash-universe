/* Liquid metal: a full-screen surface of molten gold, silver or both, rendered with vgpu (WebGPU). ES module.
 * Tuned in frames/23-metal-lab.html; the research behind it is in LIQUID-METAL-RESEARCH.md.
 *
 * The surface (one pass, no textures): each pixel's view ray meets a plane; the plane's height there is a domain-warped
 * fBm of gradient noise (smooth to the second derivative, so mirror reflections of straight light edges stay smooth),
 * shaped by a soft saturation for surface tension. Warp past about 2.5 lets the surface fold back on itself: hairpins,
 * hooks and spirals, as in poured liquid. The gradient is exact (noise derivatives carried through the warp by the
 * chain rule), so the normals are too. The surface is a mirror of one of two light set-ups:
 *   ribbons  long strip lights, each with a crisp edge and a long soft tail, and a soft glow: folded metal shows them as
 *            ribbons of light, crisp on one side and fading on the other, with dark cores where the surface folds over
 *   studio   a chrome photographer's studio: a broad soft scrim overhead, black flags, a crisp softbox to one side and a
 *            smaller one opposite, strips to the sides and behind, a horizon line and a dim room
 * Fresnel (split-sum, analytic fit) brightens grazing angles; roughness widens and softens each light rather than
 * dimming it, and widens further where the normal turns fast on screen (specular anti-aliasing); creases are occluded.
 * It's drawn in linear light into a float target.
 *
 * Then: a soft copy (Blur, a Gaussian in linear light, so highlights spread like an out-of-focus lens), mixed with the
 * sharp one in drifting pockets (Focus: how much of the frame stays sharp; with none, the metal is drawn small, so
 * blurring makes it cheaper), and a wide glow (Glow) added over it. The finish pass applies the lens falloff, exposure
 * and Khronos PBR Neutral, then colours it by brightness: a gradient map from the stage's ink through the metal's
 * shadow, mid and highlight colours (gold; silver; silver + gold, cool silver mids under gold highlights; black; or
 * custom). Then Fade (soft drifting pockets sunk to ink), film grain and a dither. The finish runs at display
 * resolution (the metal below it is drawn smaller and scaled up smoothly), so the grain is crisp and doesn't moiré: a
 * fresh pattern Grain rate times a second, never sliding, sized in CSS px, strongest in the mids, with a share in the
 * shadows and a touch of colour if asked.
 *
 * Motion: the warp field and each octave drift on their own clocks, so the forms fold rather than slide; the lights
 * turn slowly, so the ribbons travel even when the surface is nearly still. Speed scales all of it.
 *
 * Budget: the metal at most 1.5 device px per CSS px × Resolution and 2.4 MP; the finish at device px, at most 2 per CSS
 * px and 8.3 MP; 30 fps by default; drawn only while the canvas is onscreen and the page visible; under reduced motion
 * it's drawn once, still.
 *
 *   import { liquidMetal, DEFAULTS } from '../assets/liquid-metal.js';
 *   const m = liquidMetal(canvas, { look: { ...DEFAULTS, material: 'gold', blur: .4, focus: 0, fade: .3 } });
 *   m.set({ roughness: .2 });   m.play(false);   m.stats   // { gpu: ms or null, fps, size: [w, h] }
 *
 * DEFAULTS is the look tuned in the lab. Its Copy button gives the same keys as JSON: paste them over these. */

const VGPU = 'https://cdn.jsdelivr.net/npm/vgpu@0.6.0/+esm';
const PREPARE = 'https://cdn.jsdelivr.net/npm/@vgpu/wgsl@0.6.0/prepare/+esm';

// Where the lab keeps its changes; readLook() is DEFAULTS with them over, so other pages (the Focus Lab) show the metal
// as it was last tuned
export const KEY = 'slash-showcase-metal-lab-2';
export function readLook() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.set) return { ...DEFAULTS, material: s.material || DEFAULTS.material, style: s.style || DEFAULTS.style, ...s.set };
  } catch (e) {}
  return { ...DEFAULTS };
}

export const STYLES = [['ribbons', 'Ribbons'], ['studio', 'Studio']];
export const MATERIALS = [['gold', 'Gold'], ['silver', 'Silver'], ['mixed', 'Silver + gold'], ['black', 'Black'], ['custom', 'Custom']];
export const TONES = [['shadow', 'Shadows'], ['mid', 'Mids'], ['light', 'Highlights']];

export const DEFAULTS = {
  // Material: which metal, and its colours by brightness (sRGB hex): shadows, mids, highlights
  material: 'mixed',
  'gold.shadow': '#3b2408', 'gold.mid': '#a8742a', 'gold.light': '#f6d084',
  'silver.shadow': '#151b25', 'silver.mid': '#76808e', 'silver.light': '#eef0f3',
  'mixed.shadow': '#162030', 'mixed.mid': '#50504e', 'mixed.light': '#f2c470',
  'black.shadow': '#0d0d10', 'black.mid': '#33343b', 'black.light': '#a7aab2',
  'custom.shadow': '#1b3566', 'custom.mid': '#f2846a', 'custom.light': '#ff2d5f',
  // Shape: form size, relief, surface tension, how much the forms bend (past ~2.5 they fold over), how far they're drawn
  // out along the flow, fine detail, camera tilt (degrees)
  scale: 2.04, depth: 1.04, tension: .32, warp: 3.51, stretch: .41, detail: 0, tilt: 34,
  // Flow: overall speed, how fast the forms fold, net drift and the flow's direction (degrees; also the stretch's)
  speed: .3, swirl: .62, drift: .05, direction: 199,
  // Light: ribbons or studio; their turn (degrees) and slow spin (degrees a second); key (the main strip, or the
  // softbox) and its size; the other strips; the soft scrim or glow; horizon line; the room's own light
  style: 'ribbons', angle: -20, spin: -.5, key: 2.6, keySize: 1, strips: 1.4, scrim: .1, horizon: .3, room: 0,
  // Surface: roughness, reflection strength, Fresnel, crease occlusion
  roughness: .25, reflection: 1, fresnel: .5, occlusion: .3,
  // Finish: exposure, vignette, glow (and its size)
  exposure: .93, vignette: .6, glow: .2, glowSize: .6,
  // Film grain, drawn at display resolution: amount, grain size (CSS px), how much shows in the shadows, colour
  // (0 mono), new patterns a second (0 still)
  grain: .36, grainSize: 1.5, grainShadows: .44, grainColour: .7, grainRate: 24,
  // Soften: defocus (0–1, up to 40 CSS px), how much of the frame stays in focus (in drifting pockets), and a fade to
  // the stage's ink in soft drifting pockets (how much of the frame they cover), their size and edge
  blur: .15, focus: 0, fade: 0, fadeSize: .67, fadeEdge: .35,
  // Quality: render size (share of 1.5 device px per CSS px) and frame rate
  resolution: .83, fps: 30,
};

/* ── Shaders (WGSL). pos is in px of the pass's target, origin top-left; so is uv ── */
const METAL = /* wgsl */`
struct P {
  view: vec4f,    // render w, h (px); 0; tan(half vertical field of view)
  cam: vec4f,     // tilt (rad); view height at the target (noise units); stretch; flow direction (rad)
  flow: vec4f,    // fold clock; warp clock; net drift (noise units, xy)
  shape: vec4f,   // depth, tension, warp, detail
  surf: vec4f,    // roughness, reflection, Fresnel, occlusion
  lamp: vec4f,    // key, strips, horizon, room
  lamp2: vec4f,   // light turn (rad), key size, style (0 ribbons, 1 studio), scrim
}
@group(0) @binding(0) var<uniform> p: P;

const TAU = 6.2831853;
const ROT = mat2x2f(0.8, 0.6, -0.6, 0.8);           // each octave turned ~37°, so no grid lines up
const LAC = 2.02;
const DIRS = array<vec2f, 5>(vec2f(0.94, 0.34), vec2f(-0.52, 0.85), vec2f(-0.71, -0.7), vec2f(0.3, -0.95), vec2f(0.99, -0.12));

// A random unit gradient per lattice point
fn grad(i: vec2i) -> vec2f {
  var v = bitcast<vec2u>(i);
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v = v ^ (v >> vec2u(16u));
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v = v ^ (v >> vec2u(16u));
  let a = f32(v.x) * (TAU / 4294967296.0);
  return vec2f(cos(a), sin(a));
}

// Gradient noise with its derivatives (value, d/dx, d/dy); quintic, so smooth to the second derivative
fn noised(x: vec2f) -> vec3f {
  let i = vec2i(floor(x));
  let f = fract(x);
  let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  let du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  let ga = grad(i);
  let gb = grad(i + vec2i(1, 0));
  let gc = grad(i + vec2i(0, 1));
  let gd = grad(i + vec2i(1, 1));
  let va = dot(ga, f);
  let vb = dot(gb, f - vec2f(1.0, 0.0));
  let vc = dot(gc, f - vec2f(0.0, 1.0));
  let vd = dot(gd, f - vec2f(1.0, 1.0));
  let k = va - vb - vc + vd;
  let v = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
  let d = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd) + du * (u.yx * k + vec2f(vb, vc) - va);
  return vec3f(v, d);
}

// fBm with derivatives. Each octave drifts its own way on clock t (smaller ones faster); octaves past the first are
// weighted by tail (Detail: 0 is one smooth octave, which folds like a ribbon rather than crumpling)
fn fbmd(x0: vec2f, n: i32, t: f32, sp: f32, tail: f32) -> vec3f {
  var x = x0;
  var m = mat2x2f(1.0, 0.0, 0.0, 1.0);
  var a = 0.5;
  var acc = vec3f(0.0);
  for (var i = 0; i < n; i++) {
    let w = select(a, a * tail, i >= 1);
    let nd = noised(x + DIRS[i] * (t * sp * (1.0 + 0.6 * f32(i))));
    acc += vec3f(nd.x, transpose(m) * nd.yz) * w;
    x = LAC * (ROT * x);
    m = LAC * ROT * m;
    a *= 0.45;                                       // under half: big forms dominate, as in a thick liquid
  }
  return acc;
}

// The surface at x: height (about -1 to 1) and its gradient, plus the height before the tension curve
struct H { h: f32, g: vec2f, raw: f32 }
fn surface(x0: vec2f) -> H {
  // Stretch: the forms drawn out along the flow's direction (M = R S Rᵀ, symmetric, so the gradient is M grad)
  let c = cos(p.cam.w);
  let sn = sin(p.cam.w);
  let R = mat2x2f(c, sn, -sn, c);
  let M = R * mat2x2f(1.0 - 0.65 * p.cam.z, 0.0, 0.0, 1.0) * transpose(R);
  let x = M * x0;
  // The warp: two broad fields bending the surface; strong enough, they fold it over
  let W = p.shape.z * 1.1;
  let ws = 0.45;
  let q1 = fbmd(x * ws + vec2f(1.7, 9.2), 2, p.flow.y, 0.11, 1.0);
  let q2 = fbmd(x * ws + vec2f(8.3, 2.8), 2, p.flow.y + 17.0, 0.09, 1.0);
  let g1 = q1.yz * ws;
  let g2 = q2.yz * ws;
  let b = fbmd(x + W * vec2f(q1.x, q2.x) + p.flow.zw, 4, p.flow.x, 0.05, p.shape.w);
  // d(height)/dx through the warp: J^T grad b, with J = I + W [grad q1; grad q2]
  let gb = vec2f(b.y * (1.0 + W * g1.x) + b.z * (W * g2.x), b.y * (W * g1.y) + b.z * (1.0 + W * g2.y));
  // Surface tension: a soft saturation, so crests round off into plateaus and the sides steepen
  let s0 = 2.6;
  let hn = b.x * s0;
  let k = max(p.shape.y * 3.0, 1e-3);
  let th = tanh(k * hn);
  let tk = tanh(k);
  var o: H;
  o.h = th / tk;
  o.g = M * gb * (s0 * k * (1.0 - th * th) / tk);
  o.raw = hn;
  return o;
}

fn rot(v: vec2f, a: f32) -> vec2f { let c = cos(a); let s = sin(a); return vec2f(c * v.x - s * v.y, s * v.x + c * v.y); }
fn rbox(q0: vec2f, b: vec2f, r: f32) -> f32 {
  let q = abs(q0) - b + r;
  return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r;
}
// A rectangular light seen in the mirror: its shape with edges softened by e; a wider blur spreads the same light
fn panel(q: vec2f, b: vec2f, r: f32, e: f32) -> f32 {
  let d = rbox(q, b, r);
  return (1.0 - smoothstep(-e, e, d)) * (b.x * b.y) / ((b.x + e) * (b.y + e));
}
// A straight black flag across the ceiling (through o, along dir, half width w): 0 in its shadow, 1 clear of it
fn flag(u: vec2f, o: vec2f, dir: vec2f, w: f32, e: f32) -> f32 {
  let d = abs(dot(u - o, vec2f(-dir.y, dir.x)));
  return smoothstep(w - e, w + e, d);
}
// A long strip light across the ceiling, seen across its width (d: distance past its edge): a crisp edge, then a long
// soft tail over w, as a strip softbox with a graded diffuser reads in liquid chrome
fn band(d: f32, w: f32, e: f32) -> f32 {
  return smoothstep(-e, e, d) * exp(-max(d, 0.0) / w) * (w / (w + e));
}

// The light the mirror sees, in world space (z up). Lights on the ceiling are placed in u = r.xy / r.z; a blur of a
// given angle covers more of that plane away from the zenith (1 + |u|²).
fn lights(R: vec3f, rough: f32) -> vec3f {
  let r = vec3f(rot(R.xy, -p.lamp2.x), R.z);
  let z = r.z;
  let blur = 0.008 + 0.3 * rough + 1.2 * rough * rough;

  // The room: a dim ceiling, darker walls, a darker floor still
  var c = p.lamp.w * (0.3 + 0.7 * smoothstep(0.0, 0.9, z)) * mix(0.2, 1.0, smoothstep(-0.35, 0.0, z));

  // The horizon: a bright line just above it, brightest towards the key, and a faint glow up the wall
  let az = atan2(r.y, r.x);
  let side = 0.25 + 0.75 * pow(0.5 + 0.5 * cos(az - 0.5), 2.0);
  let hw = 0.022 + 0.6 * blur;
  let hz = (z - 0.08) / hw;
  c += p.lamp.z * side * (exp(-hz * hz) * (0.022 / hw) + 0.05 * (1.0 - smoothstep(0.0, 0.5, z)) * step(0.0, z));

  // The ceiling
  let zc = max(z, 0.04);
  let u = r.xy / zc;
  let e = blur * (1.0 + dot(u, u));
  let on = smoothstep(0.03, 0.14, z);
  let ks = p.lamp2.y;
  if (p.lamp2.z < 0.5) {
    // Ribbons: the key, one long strip off the zenith; a thinner one on the far side and one across; a broad soft glow.
    // Only slopes facing a strip catch it, so the light runs in ribbons along the forms with dark between
    let k1 = band(dot(u, vec2f(0.0, 1.0)) - 0.45, 0.3 * ks, e);
    let k2 = band(dot(u, vec2f(-0.6, -0.8)) - 0.7, 0.16 * ks, e) * 0.7;
    let k3 = band(dot(u, vec2f(0.94, -0.34)) - 1.1, 0.1 * ks, e) * 0.5;
    let gu = u - vec2f(0.3, 0.9);
    let glow = exp(-dot(gu, gu) / 0.8);
    return vec3f(c + on * (p.lamp.x * k1 + p.lamp.y * (k2 + k3) + p.lamp2.w * glow));
  }
  // Studio: the scrim (broad and soft, brightest a little off the zenith; wider and lower when rough), two flags
  // crossing it, the key softbox to one side (hottest in the middle), a smaller one opposite, strips to the sides and behind
  let fu = u - vec2f(-0.3, 0.22);
  let fs = 0.55 + 0.8 * blur;
  let scrim = exp(-dot(fu, fu) / (2.0 * fs * fs)) * (0.3025 / (fs * fs));
  let flags = flag(u, vec2f(0.05, -0.36), vec2f(0.94, 0.34), 0.13, e) * flag(u, vec2f(-0.78, 0.0), vec2f(0.2, 0.98), 0.07, e);
  let kc = u - vec2f(0.62, 0.28);
  let kb = vec2f(0.5, 0.28) * ks;
  let kq = kc / kb;
  let key = panel(kc, kb, 0.06 * ks, e) * (0.45 + 0.55 * exp(-1.6 * dot(kq, kq)));
  let fc = u - vec2f(-0.95, -0.6);
  let fb = vec2f(0.22, 0.13) * ks;
  let fq = fc / fb;
  let fill = panel(fc, fb, 0.04 * ks, e) * (0.5 + 0.5 * exp(-1.6 * dot(fq, fq))) * 0.4;
  let s1 = panel(rot(u - vec2f(1.55, -0.1), -0.2), vec2f(0.04, 1.6), 0.04, e);
  let s2 = panel(rot(u - vec2f(-1.6, 0.3), 0.16), vec2f(0.035, 1.5), 0.035, e);
  let s3 = panel(u - vec2f(-0.1, -1.85), vec2f(1.4, 0.035), 0.035, e) * 0.6;
  return vec3f(c * mix(1.0, flags, on) + on * (p.lamp2.w * scrim * flags + p.lamp.x * (key + fill) + p.lamp.y * (s1 + s2 + s3)));
}

@fragment fn fs_main(@builtin(position) pos: vec4f, @location(0) uv: vec2f) -> @location(0) vec4f {
  let res = p.view.xy;
  let tf = p.view.w;

  // The camera: looking down at the surface, tilted forward by cam.x, framing cam.y noise units at the target
  let sc = (pos.xy - 0.5 * res) / (0.5 * res.y) * vec2f(1.0, -1.0);
  let th = p.cam.x;
  let fwd = vec3f(0.0, sin(th), -cos(th));
  let up = vec3f(0.0, cos(th), sin(th));
  let d = normalize(fwd + (vec3f(1.0, 0.0, 0.0) * sc.x + up * sc.y) * tf);
  let ro = -fwd * (p.cam.y / (2.0 * tf));
  let x = ro.xy + d.xy * (-ro.z / min(d.z, -1e-3));

  // The surface and its normal
  let s = surface(x);
  let slope = p.shape.x * 0.25 * s.g;                 // Depth 1: typical tilts of 25–35°, steepest about 60°
  let N = normalize(vec3f(-slope, 1.0));
  let V = -d;
  let R = reflect(d, N);
  let NoV = clamp(dot(N, V), 1e-3, 1.0);

  // Roughness, widened where the normal turns fast on screen (specular anti-aliasing)
  let dx = dpdx(N);
  let dy = dpdy(N);
  let a0 = p.surf.x * p.surf.x;
  let a2 = clamp(a0 * a0 + min(dot(dx, dx) + dot(dy, dy), 0.2), 0.0, 1.0);
  let rough = sqrt(sqrt(a2));

  // Fresnel: split-sum response, analytic fit (Karis), for a bright metal; the slider scales the grazing term. Colour
  // comes later, from brightness (the finish's gradient map)
  let r4 = rough * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04);
  let a = min(r4.x * r4.x, exp2(-9.28 * NoV)) * r4.x + r4.y;
  let ab = vec2f(-1.04, 1.04) * a + r4.zw;
  var F = 0.9 * ab.x + ab.y * p.surf.z;

  // Creases: occluded; reflections that point back into the surface see more metal, not the light
  let valley = 1.0 - smoothstep(-1.0, 0.4, s.h);
  let occ = clamp(p.surf.w * valley * (0.55 + 0.45 * smoothstep(0.0, 0.8, length(slope))), 0.0, 0.92);
  F *= (1.0 - 0.8 * occ) * mix(1.0, 0.35, 1.0 - smoothstep(-0.25, 0.05, R.z));

  return vec4f(lights(R, rough) * F * p.surf.y, 1.0);   // linear light, unclamped
}`;

// Separable Gaussian, one direction per pass: up to 32 taps a side, gap texels apart. When it reads a larger texture
// (pre > 0), each tap averages four bilinear samples, so thin highlights don't alias as it shrinks
const BLUR = /* wgsl */`
struct P { dir: vec2f, sigma: f32, gap: f32, pre: vec2f, n: f32, pad: f32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var samp: sampler;

fn tap(uv: vec2f) -> vec3f {
  if (p.pre.x <= 0.0) { return textureSampleLevel(src, samp, uv, 0.0).rgb; }
  let o = p.pre;
  return 0.25 * (textureSampleLevel(src, samp, uv + o, 0.0).rgb + textureSampleLevel(src, samp, uv - o, 0.0).rgb
    + textureSampleLevel(src, samp, uv + vec2f(o.x, -o.y), 0.0).rgb + textureSampleLevel(src, samp, uv + vec2f(-o.x, o.y), 0.0).rgb);
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  var acc = tap(uv);
  var ws = 1.0;
  for (var i = 1; i <= 32; i++) {
    if (f32(i) > p.n) { break; }
    let x = f32(i) * p.gap;
    let w = exp(-0.5 * x * x / (p.sigma * p.sigma));
    acc += (tap(uv + p.dir * x) + tap(uv - p.dir * x)) * w;
    ws += 2.0 * w;
  }
  return vec4f(acc / ws, 1.0);
}`;

// The finish, at display resolution: focus, glow, lens falloff, exposure, tone, the gradient map, fade, film grain
const FINISH = /* wgsl */`
struct P {
  post: vec4f,    // exposure, fade, vignette, frame number
  size: vec4f,    // canvas w, h (px); glow; focus
  fade: vec4f,    // pocket size, fade edge, clock, soft copy on (1) or not (0)
  c0: vec4f,      // shadows (sRGB)
  c1: vec4f,      // mids
  c2: vec4f,      // highlights
  grain: vec4f,   // amount, size (canvas px), in the shadows, colour
  grain2: vec4f,  // grain frame (a new pattern each), 0, 0, 0
}
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var sharp: texture_2d<f32>;
@group(0) @binding(2) var soft: texture_2d<f32>;
@group(0) @binding(3) var halo: texture_2d<f32>;
@group(0) @binding(4) var samp: sampler;

const INK = vec3f(0.039, 0.039, 0.035);               // the stage's ink, #0a0a09
const LW = vec3f(0.2126, 0.7152, 0.0722);

// Khronos PBR Neutral: 1:1 up to about 0.8, then a soft shoulder
fn neutral(c0: vec3f) -> vec3f {
  let x = min(c0.r, min(c0.g, c0.b));
  let off = select(0.04, x - 6.25 * x * x, x < 0.08);
  var c = c0 - off;
  let peak = max(c.r, max(c.g, c.b));
  if (peak < 0.76) { return c; }
  let d = 0.24;
  let np = 1.0 - d * d / (peak + d - 0.76);
  c *= np / peak;
  let g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0);
  return mix(c, vec3f(np), g);
}
fn srgb1(c: f32) -> f32 { return select(1.055 * pow(c, 1.0 / 2.4) - 0.055, c * 12.92, c <= 0.0031308); }
// The gradient map, as a designer's: ink at 0, shadows at .25, mids at .55, highlights at .9, and a touch lighter at 1
// (sRGB, linear between), so the brightest cores still have somewhere to go
fn ramp(y: f32) -> vec3f {
  let a = clamp(y / 0.25, 0.0, 1.0);
  let b = clamp((y - 0.25) / 0.3, 0.0, 1.0);
  let c = clamp((y - 0.55) / 0.35, 0.0, 1.0);
  let d = clamp((y - 0.9) / 0.1, 0.0, 1.0);
  let top = mix(p.c2.rgb, vec3f(1.0), 0.35);
  return mix(mix(mix(mix(INK, p.c0.rgb, a), p.c1.rgb, b), p.c2.rgb, c), top, d);
}
fn hash3(q: vec3u) -> vec3f {
  var v = q * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v = v ^ (v >> vec3u(16u));
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3f(v) / 4294967296.0;
}
// Smooth value noise, 0 to 1
fn h21(q: vec2f) -> f32 {
  var v = bitcast<vec2u>(vec2i(floor(q)));
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v = v ^ (v >> vec2u(16u));
  v.x += v.y * 1664525u;
  return f32(v.x) / 4294967296.0;
}
fn vnoise(x: vec2f) -> f32 {
  let i = floor(x);
  let f = fract(x);
  let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(h21(i), h21(i + vec2f(1.0, 0.0)), u.x), mix(h21(i + vec2f(0.0, 1.0)), h21(i + vec2f(1.0, 1.0)), u.x), u.y);
}
// Broad soft pockets drifting on clock t, about 0 to 1; share is how much of the frame they cover, e their edge
fn pockets(q: vec2f, t: f32, seed: f32, share: f32, e: f32) -> f32 {
  let n = (0.62 * vnoise(q + vec2f(t * 0.31, t * 0.12) + seed) + 0.38 * vnoise(q * 2.03 + vec2f(-t * 0.2, t * 0.27) + seed * 3.0) - 0.5) * 1.9 + 0.5;
  let th = mix(1.0 + e, -e, share);
  return smoothstep(th - e, th + e, n);
}

// Film grain: a fresh random pattern every grain frame (no sliding), per channel, about -1 to 1. Size 1 is one canvas
// px; larger grains are smooth clumps, two lattices half a cell apart so no grid shows
fn gcell(i: vec2f, f: u32) -> vec3f {
  let c = vec2i(i);
  return hash3(vec3u(bitcast<vec2u>(c), f)) * 2.0 - 1.0;
}
fn glat(q: vec2f, f: u32) -> vec3f {
  let i = floor(q);
  let t = fract(q);
  let u = t * t * (3.0 - 2.0 * t);
  return mix(mix(gcell(i, f), gcell(i + vec2f(1.0, 0.0), f), u.x), mix(gcell(i + vec2f(0.0, 1.0), f), gcell(i + vec2f(1.0, 1.0), f), u.x), u.y);
}
fn grainAt(px: vec2f, size: f32, f: u32) -> vec3f {
  if (size <= 1.05) { return gcell(floor(px), f) * 0.8; }
  let q = px / size;
  return (glat(q, f) + glat(q + vec2f(0.5, 0.5), f ^ 0x9e3779b9u)) * 0.75;
}

@fragment fn fs_main(@builtin(position) pos: vec4f, @location(0) uv: vec2f) -> @location(0) vec4f {
  let vq = (uv - 0.5) * vec2f(p.size.x / p.size.y, 1.0);
  let pq = vq * (1.6 / max(p.fade.x, 0.05));
  let t = p.fade.z;

  // Focus: the soft copy, with the sharp one showing through in pockets (Focus: how much of the frame; with none, the
  // soft copy alone)
  var col = textureSampleLevel(sharp, samp, uv, 0.0).rgb;
  if (p.fade.w > 0.5) {
    let sc = textureSampleLevel(soft, samp, uv, 0.0).rgb;
    col = select(sc, mix(sc, col, pockets(pq * 0.8, t * 0.8, 23.4, p.size.w, 0.28)), p.size.w > 0.001);
  }
  // Glow: a wide blur of it, added, so the lights bleed into the dark round them
  if (p.size.z > 0.0) { col += textureSampleLevel(halo, samp, uv, 0.0).rgb * p.size.z; }

  col *= (1.0 - p.post.z * smoothstep(0.2, 1.05, length(vq))) * p.post.x;
  let y = srgb1(clamp(dot(neutral(max(col, vec3f(0.0))), LW), 0.0, 1.0));
  var cc = ramp(y);

  // Fade: soft drifting pockets sunk to ink (Fade: how much of the frame), so parts of it fall away while others stay lit
  if (p.post.y > 0.0) { cc = mix(cc, INK, pockets(pq, t, 3.7, p.post.y, p.fade.y)); }

  // Film grain: strongest in the mids, a share of it in the shadows (so the blacks crawl as film's do), less in the
  // highlights; mono or with some colour
  if (p.grain.x > 0.0) {
    let lum = dot(cc, LW);
    let g = grainAt(pos.xy, p.grain.y, u32(p.grain2.x));
    let gm = mix(vec3f(dot(g, vec3f(0.3333))), g, p.grain.w);
    let wl = mix(p.grain.z, 1.0, smoothstep(0.02, 0.35, lum)) * (1.0 - 0.5 * smoothstep(0.7, 1.0, lum));
    cc += gm * (p.grain.x * 0.16 * wl);
  }
  let n = hash3(vec3u(vec2u(pos.xy), u32(p.post.w)));
  cc += (n.x + n.y - 1.0) / 255.0;                    // so the dark gradients don't band
  return vec4f(cc, 1.0);
}`;

/* ── The effect ── */
const D = Math.PI / 180;
// The metal: at most 1.5 device px per CSS px × Resolution and 2.4 MP. The canvas (the finish and its grain): device px,
// at most 2 per CSS px and 8.3 MP (4K)
const MAX_DPR = 1.5, MAX_PX = 2.4e6, OUT_DPR = 2, OUT_PX = 8.3e6, HALF_FOV = Math.tan(16 * D), BLUR_PX = 40;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(String(hex).slice(i, i + 2), 16) / 255 || 0);

let lib = null;                                              // vgpu and its shader prep, loaded once per frame
const load = () => (lib = lib || Promise.all([import(VGPU), import(PREPARE)]));

// onframe(canvas): called right after each frame is drawn, while the canvas can still be read (drawImage it then);
// outDpr: the canvas's device px per CSS px at most (the finish and grain), 2 unless a page wants fewer
export function liquidMetal(canvas, { look = {}, timing = false, onframe = null, outDpr = OUT_DPR } = {}) {
  let L = { ...DEFAULTS, ...look };
  let V, gpu, surf, A, B, C, Dg, E, fx, softH, softV, glowH, glowV, fin, gpuTimer = null;
  let ready = false, playing = true, dirty = true;
  let visible = !document.hidden, onscreen = true;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let still = motion.matches;
  let raf = 0, last = 0, cw = 0, ch = 0, bw = 0, bh = 0, frame = 0;
  const sizes = new Map();
  // The clocks: advanced by dt × speed, so changing a speed never jumps the surface; grain runs on real time
  let tFold = 3.7, tWarp = 1.3, dx = 0, dy = 0, spin = 0, tGrain = 0;
  const stats = { gpu: null, fps: 0, size: [0, 0] };
  let fpsN = 0, fpsT = performance.now();

  // The canvas in device px (for the finish and its grain), the metal's full size, and metal px per CSS px
  function size() {
    const r = canvas.getBoundingClientRect(), cssW = Math.max(r.width, 1), cssH = Math.max(r.height, 1);
    const cap = (k, max) => Math.min(k, Math.sqrt(max / (cssW * cssH)));
    const ko = cap(Math.min(devicePixelRatio || 1, outDpr), OUT_PX);
    const km = Math.min(ko, cap(Math.min(devicePixelRatio || 1, MAX_DPR) * clamp(+L.resolution, .1, 1), MAX_PX));
    const px = (v, k) => Math.max(2, Math.round(v * k));
    return [px(cssW, ko), px(cssH, ko), px(cssW, km), px(cssH, km), km, ko];
  }
  // A target at a share of the metal's full size, resized only when that changes
  function fit(t, s) {
    const w = Math.max(2, Math.round(bw * s)), h = Math.max(2, Math.round(bh * s)), was = sizes.get(t);
    if (!was || was[0] !== w || was[1] !== h) { t.resize([w, h]); sizes.set(t, [w, h]); }
    return [w, h];
  }
  // A blur pass's settings: sigma in its own px, reading a texture `ratio` times its size. Taps at most 1.25 px apart:
  // bilinear filtering covers the gaps
  function blurP(dir, size, sigma, ratio) {
    const n = Math.min(32, Math.max(1, Math.ceil(3 * sigma / 1.25)));
    return { dir: dir === 'h' ? [1 / size[0], 0] : [0, 1 / size[1]], sigma: Math.max(sigma, .3), gap: 3 * sigma / n,
      pre: ratio > 1.5 ? [.25 / size[0], .25 / size[1]] : [0, 0], n, pad: 0 };
  }

  function advance(dt) {
    tGrain += dt;
    const t = dt * L.speed;
    tFold += t; tWarp += t * L.swirl;
    dx += t * L.drift * Math.cos(L.direction * D); dy += t * L.drift * Math.sin(L.direction * D);
    spin += t * L.spin;
  }

  const pass = (f, target, effect, name) => (gpuTimer
    ? f.pass({ target, timer: gpuTimer.span(name) }, (pp) => pp.draw(effect))
    : f.pass(target, effect));

  function draw() {
    const [w, h, w2, h2, k, ko] = size();
    if (w !== cw || h !== ch) { cw = w; ch = h; surf.resize([cw, ch]); }
    bw = w2; bh = h2;
    // Blur: its radius in metal px; none needed when everything is in focus. With nothing in focus, the metal is drawn
    // as small as the blur allows
    const sig = clamp(+L.blur, 0, 1) * BLUR_PX * k, focus = clamp(+L.focus, 0, 1);
    const softOn = sig > .3 && focus < .999;
    const sq = softOn ? Math.max(.2, 1 / (1 + sig / 4)) : 1;
    const rs = softOn && focus < .001 ? sq : 1;
    const ma = fit(A, rs);
    stats.size = ma;
    const sc = Math.max(sq, rs / 4);
    // Glow: a wide blur (Glow size: up to 16% of the height), drawn small; read from the soft copy when there is one
    // (already small and smooth), else from the metal
    const glow = Math.max(0, +L.glow), sg = clamp(+L.glowSize, .05, 2) * .08 * bh;
    const gsrc = softOn ? sc : rs;
    const gq = clamp(8 / sg, gsrc / 4, gsrc);

    const m = MATERIALS.some(([id]) => id === L.material) ? L.material : 'mixed';
    const col = (tone) => [...rgb(L[m + '.' + tone] || DEFAULTS[m + '.' + tone]), 0];
    fx.set({ p: {
      view: [ma[0], ma[1], 0, HALF_FOV],
      cam: [clamp(+L.tilt, 0, 60) * D, 1.7 / Math.max(+L.scale, .05), clamp(+L.stretch, 0, 1), +L.direction * D],
      flow: [tFold, tWarp, dx, dy],
      shape: [+L.depth, +L.tension, +L.warp, +L.detail],
      surf: [clamp(+L.roughness, .02, 1), +L.reflection, +L.fresnel, +L.occlusion],
      lamp: [+L.key, +L.strips, +L.horizon, +L.room],
      lamp2: [(+L.angle + spin) * D, +L.keySize, L.style === 'studio' ? 1 : 0, +L.scrim],
    } });
    let mb, mg;
    if (softOn) {
      mb = fit(B, sc); fit(C, sc);
      softH.set({ p: blurP('h', mb, sig * sc, rs / sc) });
      softV.set({ p: blurP('v', mb, sig * sc, 1) });
    }
    if (glow > .001) {
      mg = fit(Dg, gq); fit(E, gq);
      glowH.set({ src: softOn ? C : A, p: blurP('h', mg, sg * gq, gsrc / gq) });
      glowV.set({ p: blurP('v', mg, sg * gq, 1) });
    }
    fin.set({ p: {
      post: [+L.exposure, clamp(+L.fade, 0, 1), +L.vignette, frame % 65536],
      size: [cw, ch, glow > .001 ? glow : 0, focus],
      fade: [+L.fadeSize, clamp(+L.fadeEdge, .01, 1), tFold * .12, softOn ? 1 : 0],
      c0: col('shadow'), c1: col('mid'), c2: col('light'),
      // Grain size is in CSS px; a new pattern Grain rate times a second (0: still)
      grain: [clamp(+L.grain, 0, 2), Math.max(.5, +L.grainSize * ko), clamp(+L.grainShadows, 0, 1), clamp(+L.grainColour, 0, 1)],
      grain2: [+L.grainRate > 0 ? Math.floor(tGrain * +L.grainRate) % 65536 : 0, 0, 0, 0],
    } });
    V.frame(gpu, (f) => {
      pass(f, A, fx, 'metal');
      if (softOn) { pass(f, B, softH, 'blurH'); pass(f, C, softV, 'blurV'); }
      if (glow > .001) { pass(f, Dg, glowH, 'glowH'); pass(f, E, glowV, 'glowV'); }
      pass(f, surf, fin, 'finish');
    });
    if (onframe) onframe(canvas);
    frame++; fpsN++; dirty = false;
    const now = performance.now();
    if (now - fpsT >= 1000) { stats.fps = Math.round(fpsN * 1000 / (now - fpsT)); fpsN = 0; fpsT = now; }
  }

  const moving = () => playing && !still;
  const awake = () => ready && visible && onscreen;
  function tick(now) {
    raf = 0;
    if (!awake() || (!moving() && !dirty)) { last = 0; return; }
    if (!moving()) { draw(); return; }                       // a change while still: one frame
    raf = requestAnimationFrame(tick);
    const interval = 1000 / clamp(+L.fps || 30, 10, 120);
    if (last && now - last < interval - 3 && !dirty) return;
    const dt = last ? Math.min((now - last) / 1000, .1) : 0;
    last = now;
    advance(dt);
    draw();
  }
  const wake = () => { if (!raf && awake()) raf = requestAnimationFrame(tick); };

  const io = new IntersectionObserver(([e]) => { onscreen = e.isIntersecting; wake(); });
  io.observe(canvas);
  const onVis = () => { visible = !document.hidden; wake(); };
  document.addEventListener('visibilitychange', onVis);
  const onMotion = () => { still = motion.matches; dirty = true; wake(); };
  motion.addEventListener('change', onMotion);
  const ro = new ResizeObserver(() => { dirty = true; wake(); });
  ro.observe(canvas);

  const M = {
    set(look) { L = { ...L, ...look }; dirty = true; wake(); return M; },
    play(on = true) { playing = !!on; dirty = true; wake(); return M; },
    get playing() { return playing; },
    get look() { return L; },
    stats,
    stop() {
      cancelAnimationFrame(raf); raf = 0; ready = false;
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', onVis); motion.removeEventListener('change', onMotion);
      if (gpuTimer) gpuTimer.dispose();
    },
  };
  M.ready = (async () => {
    if (!navigator.gpu) throw new Error('WebGPU is not available');
    const [lv, { prepareShader }] = await load();
    V = lv;
    // GPU timing when asked for and the adapter has it
    if (timing) { try { gpu = await V.init({ requiredFeatures: ['timestamp-query'] }); } catch (e) { gpu = null; } }
    if (!gpu) gpu = await V.init();
    gpu.onError((err) => console.error('[liquid metal]', err));
    const samp = V.sampler(gpu, { magFilter: 'linear', minFilter: 'linear', addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge' });
    surf = V.surface(gpu, canvas, { size: [2, 2], autoResize: false, alphaMode: 'opaque', label: 'liquid-metal' });
    const rt = (label) => V.target(gpu, { size: [2, 2], format: 'rgba16float', label: 'liquid-metal-' + label });
    A = rt('a'); B = rt('b'); C = rt('c'); Dg = rt('d'); E = rt('e');
    fx = V.effect(gpu, prepareShader(METAL), { label: 'liquid-metal' });
    const blur = prepareShader(BLUR);
    softH = V.effect(gpu, blur, { label: 'liquid-metal-soft-h', set: { src: A, samp } });
    softV = V.effect(gpu, blur, { label: 'liquid-metal-soft-v', set: { src: B, samp } });
    glowH = V.effect(gpu, blur, { label: 'liquid-metal-glow-h', set: { src: A, samp } });
    glowV = V.effect(gpu, blur, { label: 'liquid-metal-glow-v', set: { src: Dg, samp } });
    fin = V.effect(gpu, prepareShader(FINISH), { label: 'liquid-metal-finish', set: { sharp: A, soft: C, halo: E, samp } });
    if (timing && gpu.gpu.features.has('timestamp-query')) {
      gpuTimer = V.timer(gpu);
      let avg = null;
      gpuTimer.onResults((sp) => {
        stats.passes = { ...sp };
        // Some GPUs (Apple's) report each pass from the frame's start, so the spans only grow: then the last is the
        // frame; otherwise they add up
        const v = Object.values(sp).filter(Number.isFinite);
        const ms = v.every((x, i) => !i || x >= v[i - 1]) ? v[v.length - 1] || 0 : v.reduce((a, b) => a + b, 0);
        if (ms > 0) { avg = avg == null ? ms : avg + (ms - avg) * .1; stats.gpu = avg; }
      });
    }
    ready = true; dirty = true;
    wake();
  })();
  return M;
}
