/*
 * Lit metal card faces, rendered with vgpu (WebGPU). ES module.
 *
 * Each face is a canvas inside the card's CSS 3D markup: the page keeps moving the card as before and tells the face
 * how it is turned; the shader lights the face's own surface for that pose. Only faces that changed are drawn, so a
 * card at rest costs nothing.
 *
 * Surface maps (assets/cards), baked from the modelled card in the Blender scene (Mason_Card: CR80, 85.6 × 53.98 mm,
 * 0.765 mm thick, corner radius 3.18 mm):
 *   metal-front.png   R height, G debossed floor (logo, lines, VISA: 0.15 mm deep), B chip contacts
 *   metal-back.png    R height (raised plates 0.035 mm), G print, B stripe (1) and dove (.5); the number, expiry,
 *                     CVV and name are drawn into it here, so the name follows the one typed in the card picker
 *   platinum-{m}-face.jpg  the Platinum (globe) art with its logos moved to the model's positions; printed, so flat
 *   platinum-ink.png  those logos (white print)
 * Two designs, each in gold, silver and black: 'platinum' (the globe art, printed, no relief) and 'lines' (the model's
 * debossed lines). Gold and silver are metal under a matte powder coat (the lines cut through to bare, polished metal);
 * black is plastic.
 *
 * The look (lights, studio, surface, materials) is tuned in frames/21-card-lab.html and saved under KEY; every page
 * reads it from there, so a change in the lab shows on the cards.
 */
const VGPU = 'https://cdn.jsdelivr.net/npm/vgpu@0.6.0/+esm';
const PREPARE = 'https://cdn.jsdelivr.net/npm/@vgpu/wgsl@0.6.0/prepare/+esm';
const CARDS = new URL('./cards/', import.meta.url).href;
const INTER = new URL('./fonts/Inter.ttf', import.meta.url).href;

export const KEY = 'slash-showcase-card-lab';
export const DESIGN_KEY = 'slash-showcase-card-design';
export const DESIGNS = [['platinum', 'Global'], ['lines', 'Slash']];
export const MATERIALS = [['gold', 'Gold'], ['silver', 'Silver'], ['black', 'Black']];
// What each card is made of: the gold and silver cards are powder-coated metal, the black one plastic
export const PLASTIC = { gold: false, silver: false, black: true };
// Card corner radius from the model (3.18 mm on 85.6 × 53.98 mm), for border-radius
export const RADIUS = '3.71% / 5.89%';

// ── Settings: [group, rows]; ids with a dot are per material ──
const num = (id, label, min, max, step, def) => ({ kind: 'num', id, label, min, max, step, def });
const col = (id, label, def) => ({ kind: 'color', id, label, def });
// Per card: its colour and roughness; for metal, how much of the coat is colour rather than metal; the lines (bare
// metal on metal cards, the plastic itself on the black one); the chip; the print on the back
const matRows = (m, { color, matte, coat, lines, linesRough, chip, ink }) => [
  col(m + '.color', PLASTIC[m] ? 'Plastic' : 'Coat', color), num(m + '.matte', 'Roughness', .02, 1, .01, matte),
  ...(PLASTIC[m] ? [num(m + '.sheen', 'Sheen', 0, 1, .01, .45)] : [num(m + '.coat', 'Coat colour', 0, 1, .01, coat)]),
  col(m + '.lines', 'Lines', lines), num(m + '.linesRough', 'Lines rough', .02, 1, .01, linesRough),
  col(m + '.chip', 'Chip', chip), col(m + '.ink', 'Back print', ink),
];
export const GROUPS = [
  ['Light', [
    num('keyAz', 'Key angle', -90, 90, 1, -40), num('keyEl', 'Key height', -20, 70, 1, 14), num('keyLen', 'Key length', 0, 120, 1, 56),
    num('keySize', 'Key size', 0, 800, 1, 110), num('key', 'Key', 0, 6, .01, .5),
    num('fillAz', 'Fill angle', -90, 90, 1, 58), num('fillEl', 'Fill height', -20, 70, 1, 6), num('fill', 'Fill', 0, 6, .01, .4),
  ]],
  ['Studio', [
    num('front', 'Front', 0, 2, .01, 1), num('top', 'Ceiling', 0, 2, .01, .42), num('floor', 'Floor', 0, 1, .01, .03), num('sides', 'Sides', 0, 1.5, .01, .22),
    num('exposure', 'Exposure', .3, 2.5, .01, 1),
  ]],
  ['Surface', [
    num('depth', 'Depth', 0, 3, .01, 1.1), num('soften', 'Edge soften', 0, 2, .01, .1), num('cavity', 'Cavity', 0, 3, .01, 1.3),
    num('powder', 'Powder', 0, 1.5, .01, .9), num('powderSize', 'Powder size', .05, 1.5, .01, .1), num('flakes', 'Flakes', 0, 1.5, .01, 1.3),
  ]],
  ['Gold', matRows('gold', { color: '#d4ad6e', matte: .58, coat: .42, lines: '#f6d9a2', linesRough: .07, chip: '#e6cb92', ink: '#2c2822' })],
  ['Silver', matRows('silver', { color: '#bcbec2', matte: .44, coat: .22, lines: '#f4f5f8', linesRough: .4, chip: '#d6d6d6', ink: '#2a2a2c' })],
  ['Black', matRows('black', { color: '#000000', matte: .42, lines: '#8f8f8f', linesRough: .62, chip: '#8f8f8f', ink: '#8f8f8f' })],
  ['Details', [
    num('art', 'Print', 0, 2.5, .01, 1.6), num('inkRough', 'Print rough', .02, 1, .01, .44),
    num('chipRough', 'Chip rough', .02, 1, .01, .4), col('stripe', 'Stripe', '#000000'), num('stripeRough', 'Stripe rough', .02, 1, .01, .4),
    num('holo', 'Hologram', 0, 1.5, .01, .8), num('edgeRough', 'Edge rough', .02, 1, .01, .4),
  ]],
];
export const ROWS = GROUPS.flatMap(([, rows]) => rows);

export function readSaved() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return s; } catch (e) {}
  return {};
}
// The look: defaults with the lab's saved changes over them
export function readLook(saved = readSaved()) {
  const set = saved.set || {};
  return Object.fromEntries(ROWS.map((r) => [r.id, r.id in set ? (r.kind === 'num' ? +set[r.id] : set[r.id]) : r.def]));
}
export function readDesign() {
  try { if (localStorage.getItem(DESIGN_KEY) === 'lines') return 'lines'; } catch (e) {}
  return 'platinum';
}

// ── Shader ──
const COMMON = /* wgsl */`
struct P {
  res: vec4f,      // output w, h; map w, h
  card: vec4f,     // card w, h (css px); mode (0 metal front, 1 metal back, 2 platinum front, 3 platinum back); unused
  pose: vec4f,     // turn (rad); lift up, lift toward the camera (px); camera distance (px)
  cam: vec4f,      // camera x, y (px from the card's centre, y up); edge soften (mip levels); depth
  key: vec4f,      // azimuth, elevation, half length (rad); power
  fill: vec4f,
  lamp: vec4f,     // key radius, fill radius, lights' distance (px); exposure
  env: vec4f,      // front wall, ceiling, floor; cavity
  brush: vec4f,    // field angle, recess angle (rad); hologram; print metal
  metal: vec4f,    // colour (linear) + roughness
  recess: vec4f,
  chip: vec4f,
  ink: vec4f,
  stripe: vec4f,
  room: vec4f,     // the room's side walls; plastic (1) or metal (0); the plastic's sheen (1 for metal cards); unused
  finish: vec4f,   // powder texture, its size (mm), flakes; coat (share of the coat that's colour, not metal)
}
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var geo: texture_2d<f32>;
@group(0) @binding(2) var art: texture_2d<f32>;
@group(0) @binding(3) var mask: texture_2d<f32>;
@group(0) @binding(4) var samp: sampler;

const PI = 3.14159265;
const MM = vec2f(85.6, 53.98);
const CHIP = vec4f(0.1333, 0.3669, 0.2593, 0.5209);     // the chip and its pocket (uv), with a margin
const DOVE = vec4f(0.0492, 0.561, 0.1423, 0.7645);      // the hologram on the Platinum backs (uv)
const STRIPE = vec2f(0.0877, 0.2426);                   // the magnetic stripe on the Platinum backs (v)

fn hash(q: vec2i) -> f32 {
  var h = (u32(q.x) * 1597334677u) ^ (u32(q.y) * 3812015801u);
  h = h ^ (h >> 16u); h = h * 2246822519u; h = h ^ (h >> 13u); h = h * 3266489917u; h = h ^ (h >> 16u);
  return f32(h) / 4294967295.0;
}
fn vnoise(x: vec2f) -> f32 {
  let i = vec2i(floor(x));
  let f = fract(x);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2i(1, 0)), u.x), mix(hash(i + vec2i(0, 1)), hash(i + vec2i(1, 1)), u.x), u.y);
}
fn fbm(x: vec2f) -> f32 {
  return 0.55 * vnoise(x) + 0.3 * vnoise(x * vec2f(2.03, 1.97) + 11.3) + 0.15 * vnoise(x * vec2f(4.1, 3.9) + 27.1);
}
fn ign(q: vec2f) -> f32 { return fract(52.9829189 * fract(dot(q, vec2f(0.06711056, 0.00583715)))); }
// How much of a texture of this size (mm) to show at a pixel footprint of fp (mm): none below about a pixel
fn detail(size: f32, fp: f32) -> f32 { return smoothstep(0.75, 2.0, size / fp); }
fn inChip(q: vec2f) -> f32 {
  let a = step(CHIP.xy, q);
  let b = step(q, CHIP.zw);
  return a.x * a.y * b.x * b.y;
}
// Height (0..1 of the bake's range) as this design has it: the Platinum print is flat, only the chip and the rolled
// edge keep their shape
fn height(q: vec2f, lod: f32) -> f32 {
  let s = textureSampleLevel(geo, samp, q, lod);
  let mode = i32(p.card.z + 0.5);
  if (mode == 2) { return s.r + 0.75 * s.g * (1.0 - inChip(q)); }
  if (mode == 3) { return s.r + 0.75 * s.g + 0.15 * s.b; }
  return s.r;
}
fn rotY(v: vec3f, a: f32) -> vec3f {
  let c = cos(a);
  let s = sin(a);
  return vec3f(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}
fn dirOf(az: f32, el: f32) -> vec3f { return vec3f(sin(az) * cos(el), sin(el), cos(az) * cos(el)); }
// Split-sum environment response, analytic fit (Karis)
fn envBRDF(f0: vec3f, r: f32, nv: f32) -> vec3f {
  let k = r * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04);
  let a = min(k.x * k.x, exp2(-9.28 * nv)) * k.x + k.y;
  let ab = vec2f(-1.04, 1.04) * a + k.zw;
  return f0 * ab.x + ab.y;
}
// The studio the card reflects: a soft wall of light behind the camera, a dim ceiling, a dark floor and a glow around
// each strip light. Rough metal sees it blurred.
fn studio(r: vec3f, rough: f32) -> vec3f {
  let w = 1.0 + 4.0 * rough;
  var c = vec3f(mix(p.env.z, p.env.y, smoothstep(-0.4, 0.9, r.y)));
  // The wall behind the camera: a broad soft box, brightest a little up and to the left
  let sx = 0.2 + 0.4 * rough;
  let sy = 0.17 + 0.4 * rough;
  let d = r.xy / max(r.z, 0.05) - vec2f(-0.08, 0.07);
  let wall = 0.36 + 0.6 * exp(-0.5 * (d.x * d.x / (sx * sx) + d.y * d.y / (sy * sy)));
  c += p.env.x * wall * smoothstep(0.0, 0.45, r.z) * vec3f(1.0, 0.985, 0.96);
  // Dim walls to the sides and behind, so a card turned far from the camera still shows its metal
  c += p.room.x * (1.0 - smoothstep(0.0, 0.45, r.z)) * (1.0 - smoothstep(0.35, 0.95, abs(r.y)));
  c += p.key.w * 0.08 * exp((dot(r, dirOf(p.key.x, p.key.y)) - 1.0) * 6.0 / w);
  c += p.fill.w * 0.06 * exp((dot(r, dirOf(p.fill.x, p.fill.y)) - 1.0) * 6.0 / w);
  return c;
}
// A vertical strip light (L: azimuth, elevation, half length, power; radius in px): its brightest point along the
// reflection, anisotropic GGX widened by the strip's size. Returns specular without Fresnel, the Fresnel weight, and
// the diffuse term.
fn strip(P: vec3f, N: vec3f, V: vec3f, T: vec3f, B: vec3f, at: f32, ab: f32, L4: vec4f, radius: f32) -> vec3f {
  let dist = p.lamp.z;
  let A = dirOf(L4.x, L4.y - L4.z) * dist - P;
  let ld = dirOf(L4.x, L4.y + L4.z) * dist - P - A;
  let R = reflect(-V, N);
  let rld = dot(R, ld);
  let t = clamp((dot(R, A) * rld - dot(A, ld)) / max(dot(ld, ld) - rld * rld, 1e-3), 0.0, 1.0);
  let toL = A + ld * t;
  let d = length(toL);
  let L = toL / d;
  let H = normalize(L + V);
  let nl = max(dot(N, L), 0.0);
  let nv = max(dot(N, V), 1e-3);
  let nh = max(dot(N, H), 0.0);
  let ar = radius / (2.0 * d);
  let at2 = min(at + ar, 1.0);
  let ab2 = min(ab + ar, 1.0);
  let th = dot(T, H) / at2;
  let bh = dot(B, H) / ab2;
  let den = th * th + bh * bh + nh * nh;
  let D = 1.0 / (PI * at2 * ab2 * den * den);
  let a = sqrt(at2 * ab2);
  let a2 = a * a;
  let vis = 0.5 / max(nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2), 1e-4);
  let keep = sqrt(at * ab) / a;
  let fw = pow(1.0 - max(dot(V, H), 0.0), 5.0);
  let Lc = normalize(dirOf(L4.x, L4.y) * dist - P);
  return vec3f(D * vis * nl * L4.w * keep, fw, max(dot(N, Lc), 0.0) * L4.w);
}
fn shoulder(c: vec3f) -> vec3f {
  let y = dot(c, vec3f(0.2126, 0.7152, 0.0722));
  if (y <= 0.82) { return c; }
  let t = 0.82 + 0.18 * (1.0 - exp((0.82 - y) / 0.18));
  return mix(c * (t / y), vec3f(t), clamp((y - 1.0) / 2.5, 0.0, 1.0));
}
fn srgb(c: vec3f) -> vec3f {
  return select(1.055 * pow(c, vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308));
}

// What the face is at uv: its relief as a normal (card space, y up), the brush direction, and what it's made of.
// lod: the maps' mip level at this pixel; fp: card mm per pixel
struct Surf { nt: vec3f, along: vec2f, f0: vec3f, rough: f32, metal: f32, alb: vec3f, holo: f32, cav: f32 }
fn surface(uv: vec2f, lod: f32, fp: f32) -> Surf {
  let mode = i32(p.card.z + 0.5);
  let lodH = lod + p.cam.z;
  let tx = exp2(lodH) / p.res.zw;

  // Relief: height into a normal (card mm, y up)
  let h = height(uv, lodH);
  let hx = height(uv + vec2f(tx.x, 0.0), lodH) - height(uv - vec2f(tx.x, 0.0), lodH);
  let hy = height(uv + vec2f(0.0, tx.y), lodH) - height(uv - vec2f(0.0, tx.y), lodH);
  let range = select(0.20, 0.24, mode == 1);
  let sx = hx * range * p.cam.w / (2.0 * tx.x * MM.x);
  let sy = -hy * range * p.cam.w / (2.0 * tx.y * MM.y);
  var nt = normalize(vec3f(-sx, -sy, 1.0));
  let cav = clamp(1.0 - max(height(uv, lodH + 2.5) - h, 0.0) * p.env.w, 0.2, 1.0);

  // What the surface is made of here. The gold and silver cards are metal under a matte powder coat (partly metal,
  // partly colour, with fine flakes); on the Lines cards the debossed lines cut through it to bare, polished metal. The
  // black card is plastic: no metal anywhere but the chip, the stripe and the hologram.
  let plastic = p.room.y > 0.5;
  let coat = select(p.finish.w, 1.0, plastic);           // share of the coat that's colour rather than metal
  let g = textureSampleLevel(geo, samp, uv, lod);
  var f0 = p.metal.rgb;
  var alb = p.metal.rgb;
  var rough = p.metal.a;
  var metal = 1.0 - coat;
  var bare = 0.0;                                         // bare polished metal: the lines' floor, the dove plate
  var polish = 0.0;                                       // polished: the chip, the stripe
  var holo = 0.0;
  if (mode == 0 || mode == 2) {
    let cz = inChip(uv);
    var recess = g.g * (1.0 - cz);
    if (mode == 2) {
      recess = 0.0;
      let a = min(textureSampleLevel(art, samp, uv, lod).rgb * p.brush.w, vec3f(1.0));
      let ink = textureSampleLevel(mask, samp, uv, lod).r;
      f0 = a;
      alb = a;
      metal = metal * (1.0 - ink);                        // the white logos are ink
      rough = mix(rough, p.ink.a, ink);
    }
    f0 = mix(f0, p.recess.rgb, recess);
    alb = mix(alb, p.recess.rgb, recess);
    rough = mix(rough, p.recess.a, recess);
    metal = mix(metal, select(1.0, 0.0, plastic), recess);
    bare = select(recess, 0.0, plastic);
    let chip = g.b;
    let seam = g.g * cz;
    f0 = mix(mix(f0, p.chip.rgb, chip), vec3f(0.035), seam);
    rough = mix(mix(rough, p.chip.a, chip), 0.45, seam);
    metal = max(metal, max(chip, seam));
    polish = chip;
  } else if (mode == 1) {
    let stripe = clamp((g.b - 0.6) * 2.5, 0.0, 1.0);
    let dove = clamp(1.0 - abs(g.b - 0.5) * 4.0, 0.0, 1.0) * (1.0 - stripe);
    let ink = g.g * (1.0 - stripe);
    // The dove plate: bare metal on metal cards, silver foil on the plastic one
    f0 = mix(mix(p.metal.rgb, select(p.recess.rgb, vec3f(0.72, 0.73, 0.75), plastic), dove), p.stripe.rgb, stripe);
    alb = mix(p.metal.rgb, p.ink.rgb, ink);
    rough = mix(mix(mix(p.metal.a, p.recess.a, dove), p.stripe.a, stripe), p.ink.a, ink);
    metal = max(max(metal, dove), stripe) * (1.0 - ink);
    bare = dove;
    polish = stripe;
  } else {
    // The back art is a flat, light export: deeper and with more contrast as metal
    let a = min(pow(textureSampleLevel(art, samp, uv, lod).rgb, vec3f(1.2)) * 0.7 * p.brush.w, vec3f(1.0));
    let px = fp / MM.y;
    let stripe = smoothstep(STRIPE.x - px, STRIPE.x + px, uv.y) * (1.0 - smoothstep(STRIPE.y - px, STRIPE.y + px, uv.y));
    // The stripe: dark glossy tape, which only shows a sheen where a light crosses it
    f0 = mix(a, p.stripe.rgb, stripe);
    alb = a;
    rough = mix(rough, p.stripe.a, stripe);
    metal = max(metal, stripe);
    polish = stripe;
    let d = (uv - DOVE.xy) / (DOVE.zw - DOVE.xy);
    if (all(d >= vec2f(0.0)) && all(d <= vec2f(1.0))) {
      let dl = max(0.0, lod + log2(f32(textureDimensions(mask).x) / (p.res.z * (DOVE.z - DOVE.x))));
      holo = textureSampleLevel(mask, samp, d, dl).a * p.brush.z;
    }
  }

  let mm = uv * MM;
  // The bare metal is polished smooth: no texture. The coat: a fine powder texture (the plastic's is softer), and on
  // the metal cards, flakes that catch the light. Each texture has a fixed size on the card (mm), so it stays put as
  // the card turns; where it would be finer than a pixel it fades out (as a mip level would) instead of growing
  let cw = (1.0 - max(bare, polish)) * select(1.0, 0.45, plastic);
  let ps = p.finish.y;
  let c0 = fbm(mm / ps);
  let cx = fbm((mm + vec2f(ps * 0.4, 0.0)) / ps);
  let cy = fbm((mm + vec2f(0.0, ps * 0.4)) / ps);
  nt = normalize(nt + vec3f(cx - c0, -(cy - c0), 0.0) * 2.0 * p.finish.x * cw * detail(ps, fp));
  if (!plastic) {
    let fs = 0.11;
    let cell = vec2i(floor(mm / fs));
    let flake = step(1.0 - 0.07 * p.finish.z, hash(cell + vec2i(91, 17))) * (1.0 - max(bare, polish)) * detail(fs, fp);
    let fa = hash(cell + vec2i(7, 3)) * 6.2831853;
    nt = normalize(nt + vec3f(cos(fa), sin(fa), 0.0) * 0.12 * flake);
    metal = max(metal, flake * 0.7);
    rough = mix(rough, rough * 0.55, flake);
  }
  // A polished floor mirrors the room, so the cut darkens it much less than it would a matte one
  return Surf(nt, vec2f(1.0, 0.0), f0, rough, metal, alb, holo, mix(cav, 1.0, bare * 0.8));
}

// Light a surface point in the room: position P, toward the camera V, normal N, a tangent T (all in the room)
fn shade(s: Surf, P: vec3f, V: vec3f, N: vec3f, Tin: vec3f, uv: vec2f) -> vec3f {
  let T = normalize(Tin - N * dot(N, Tin) + vec3f(1e-5, 0.0, 0.0));
  let B = cross(N, T);
  let alpha = s.rough * s.rough;
  let at = max(alpha, 0.002);
  let ab = at;
  let nv = max(dot(N, V), 1e-3);
  let R = reflect(-V, N);
  let f0 = s.f0;
  let k = strip(P, N, V, T, B, at, ab, p.key, p.lamp.x);
  let f = strip(P, N, V, T, B, at, ab, p.fill, p.lamp.y);
  let env = studio(R, s.rough);
  // Metal: reflection only, tinted by its colour
  let metalC = env * envBRDF(f0, s.rough, nv) + k.x * (f0 + (1.0 - f0) * k.y) + f.x * (f0 + (1.0 - f0) * f.y);
  // Print and tape: their colour in the studio's light, under a thin clear sheen
  let irr = studio(N, 1.0) * 0.85 + (k.z + f.z) * 0.18;
  // (plastic: its sheen setting keeps the black card black under the big light behind the camera)
  let dielC = s.alb * irr + (env * envBRDF(vec3f(0.04), s.rough, nv) + k.x * (0.04 + 0.96 * k.y) + f.x * (0.04 + 0.96 * f.y)) * p.room.z;
  var c = mix(dielC, metalC, s.metal) * s.cav;
  if (s.holo > 0.0) {
    let ph = dot(R, vec3f(0.7, 0.45, 0.0)) * 2.4 + uv.y * 5.0 + uv.x * 3.0;
    let rb = 0.5 + 0.5 * cos(6.2831853 * (ph + vec3f(0.0, 0.33, 0.67)));
    c = mix(c, c * 0.5 + rb * (0.12 + 0.5 * dot(env, vec3f(0.33)) + 0.3 * k.x), s.holo);
  }
  return c;
}
// Linear light to the screen: highlights into range, sRGB, dithered
fn finish(c: vec3f, pos: vec2f) -> vec3f {
  return srgb(clamp(shoulder(c), vec3f(0.0), vec3f(1.0))) + (ign(pos) - 0.5) / 255.0;
}
`;

// A flat face: the canvas is the face, turned by CSS; the room is worked out from its pose
const FACE = /* wgsl */`
@fragment fn fs_main(@builtin(position) pos: vec4f, @location(0) uv: vec2f) -> @location(0) vec4f {
  let lod = max(0.0, log2(p.res.z / p.res.x));
  let s = surface(uv, lod, MM.x / p.res.x);
  let local = vec3f((uv.x - 0.5) * p.card.x, (0.5 - uv.y) * p.card.y, 0.0);
  let P = rotY(local, p.pose.x) + vec3f(0.0, p.pose.y, p.pose.z);
  let V = normalize(vec3f(p.cam.x, p.cam.y, p.pose.w) - P);
  let N = normalize(rotY(s.nt, p.pose.x));
  let T = rotY(vec3f(s.along.x, -s.along.y, 0.0), p.pose.x);
  return vec4f(finish(shade(s, P, V, N, T, uv) * p.lamp.w, pos.xy), 1.0);
}`;

// The 3D card: a mesh (the two faces and the rolled edge, in card mm) drawn with a camera into an offscreen target with
// depth and MSAA. Faces use the same surface as the flat ones (mode 0–3); mode 4 is the edge, where uv carries the
// direction along the edge, and p.card.w its roughness. Writes linear light; COMPOSE brings it to the screen.
const MESH = /* wgsl */`
struct M { viewProj: mat4x4f, model: mat4x4f, eye: vec4f }
@group(0) @binding(5) var<uniform> m: M;
struct VOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) wp: vec3f, @location(2) wn: vec3f }
@vertex fn vs_main(@location(0) position: vec3f, @location(1) normal: vec3f, @location(2) uv: vec2f) -> VOut {
  var o: VOut;
  let w = m.model * vec4f(position, 1.0);
  o.pos = m.viewProj * w;
  o.uv = uv;
  o.wp = w.xyz;
  o.wn = (m.model * vec4f(normal, 0.0)).xyz;
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4f {
  let mode = i32(p.card.z + 0.5);
  let fu = i.uv * p.res.zw;
  let lod = max(0.0, log2(max(max(length(dpdx(fu)), length(dpdy(fu))), 1e-4)));
  let mmuv = i.uv * MM;
  let fp = max(max(length(dpdx(mmuv)), length(dpdy(mmuv))), 1e-4);
  let V = normalize(m.eye.xyz - i.wp);
  let Ng = normalize(i.wn);
  var c: vec3f;
  if (mode == 4) {
    let T = (m.model * vec4f(i.uv, 0.0, 0.0)).xyz;
    // Coated like the face (plastic on the black card)
    let ec = select(p.finish.w, 1.0, p.room.y > 0.5);
    let s = Surf(vec3f(0.0, 0.0, 1.0), vec2f(1.0, 0.0), p.metal.rgb, p.card.w, 1.0 - ec, p.metal.rgb, 0.0, 1.0);
    c = shade(s, i.wp, V, Ng, T, vec2f(0.5));
  } else {
    let s = surface(i.uv, lod, fp);
    let side = select(1.0, -1.0, mode == 1 || mode == 3);    // the back is seen from behind: its u runs the other way
    let Tu = normalize((m.model * vec4f(side, 0.0, 0.0, 0.0)).xyz);
    let Bv = normalize((m.model * vec4f(0.0, 1.0, 0.0, 0.0)).xyz);
    let N = normalize(Tu * s.nt.x + Bv * s.nt.y + Ng * s.nt.z);
    c = shade(s, i.wp, V, N, Tu * s.along.x - Bv * s.along.y, i.uv);
  }
  return vec4f(c * p.lamp.w, 1.0);
}`;

// A stack of 3D cards (see stack()): the same mesh and shading as MESH, every card one instance, its model matrix in
// the instance's attributes. The faces' tangents come from the vertex stage, as the matrix is per instance. The
// matrix's spare row (m0.w, m1.w, m2.w) is the card's contact shadow: a face darkens toward where the next card lies
// over it (v), as softly (v) and as darkly as that card is close; m.stack.x scales it.
const STACK = /* wgsl */`
struct S { viewProj: mat4x4f, eye: vec4f, stack: vec4f }
@group(0) @binding(5) var<uniform> m: S;
struct VOut {
  @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) wp: vec3f, @location(2) wn: vec3f,
  @location(3) wx: vec3f, @location(4) wy: vec3f, @location(5) we: vec3f, @location(6) @interpolate(flat) ao: vec3f,
}
@vertex fn vs_main(@location(0) position: vec3f, @location(1) normal: vec3f, @location(2) uv: vec2f,
    @location(3) m0: vec4f, @location(4) m1: vec4f, @location(5) m2: vec4f, @location(6) m3: vec4f) -> VOut {
  var o: VOut;
  if (m3.w < 0.5) { o.pos = vec4f(0.0, 0.0, -1.0, 1.0); return o; }   // an unused instance: outside the view
  let model = mat4x4f(vec4f(m0.xyz, 0.0), vec4f(m1.xyz, 0.0), vec4f(m2.xyz, 0.0), m3);
  let w = model * vec4f(position, 1.0);
  o.pos = m.viewProj * w;
  o.uv = uv;
  o.wp = w.xyz;
  o.wn = (model * vec4f(normal, 0.0)).xyz;
  o.wx = m0.xyz;
  o.wy = m1.xyz;
  o.we = (model * vec4f(uv, 0.0, 0.0)).xyz;
  o.ao = vec3f(m0.w, m1.w, m2.w);
  return o;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4f {
  let mode = i32(p.card.z + 0.5);
  let fu = i.uv * p.res.zw;
  let lod = max(0.0, log2(max(max(length(dpdx(fu)), length(dpdy(fu))), 1e-4)));
  let mmuv = i.uv * MM;
  let fp = max(max(length(dpdx(mmuv)), length(dpdy(mmuv))), 1e-4);
  let V = normalize(m.eye.xyz - i.wp);
  let Ng = normalize(i.wn);
  var c: vec3f;
  if (mode == 4) {
    let ec = select(p.finish.w, 1.0, p.room.y > 0.5);
    let s = Surf(vec3f(0.0, 0.0, 1.0), vec2f(1.0, 0.0), p.metal.rgb, p.card.w, 1.0 - ec, p.metal.rgb, 0.0, 1.0);
    c = shade(s, i.wp, V, Ng, i.we, vec2f(0.5));
  } else {
    let s = surface(i.uv, lod, fp);
    let side = select(1.0, -1.0, mode == 1 || mode == 3);
    let Tu = normalize(i.wx) * side;
    let Bv = normalize(i.wy);
    let N = normalize(Tu * s.nt.x + Bv * s.nt.y + Ng * s.nt.z);
    c = shade(s, i.wp, V, N, Tu * s.along.x - Bv * s.along.y, i.uv);
    if ((mode == 0 || mode == 2) && i.ao.z > 0.0) {
      let dv = max((i.uv.y - i.ao.x) * sign(i.ao.y), 0.0);
      c *= 1.0 - m.stack.x * i.ao.z * exp(-dv / max(abs(i.ao.y), 1e-4));
    }
  }
  return vec4f(c * p.lamp.w, 1.0);
}`;

// The stack's light trails (see stackTrails): every segment of every line one instance, drawn as a quad facing the
// camera, as wide as the line and its glow. Widths are px at the middle card's depth and follow the perspective from
// there. Dashes are capsules along the line (mm), their lengths, places and light varied per dash; far off, where
// they'd be under a few px apart, they even out to their average. Light adds (premultiplied, alpha its brightest
// channel), so COMPOSE turns it to the screen like the cards' and the lens blooms what's bright. Depth-tested against
// the cards, without writing depth; points past the depth range are held at its ends rather than clipped.
const TRAILS = /* wgsl */`
struct T {
  viewProj: mat4x4f,
  view: vec4f,     // target w, h (px); the middle card's clip w; the least clip w a segment may have
  look: vec4f,     // thickness (px); glow; glow size (px); the most a width grows toward the camera (x)
  dash: vec4f,     // dash, gap (mm); variety (0..1); 1 dashed, 0 solid
}
@group(0) @binding(0) var<uniform> t: T;
struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) light: vec3f,
  @location(1) u: f32,                              // mm along the line
  @location(2) @interpolate(linear) v: f32,         // px across it
  @location(3) @interpolate(linear) w: vec2f,       // half its thickness, its glow size (px)
  @location(4) fade: f32,
  @location(5) @interpolate(flat) id: f32,
}
@vertex fn vs_main(@location(0) corner: vec2f, @location(1) a: vec4f, @location(2) b: vec4f,
    @location(3) da: vec4f, @location(4) db: vec4f, @location(5) c: vec4f) -> VOut {
  var o: VOut;
  let ca = t.viewProj * vec4f(a.xyz, 1.0);
  let cb = t.viewProj * vec4f(b.xyz, 1.0);
  if (c.w < 0.5 || min(ca.w, cb.w) < t.view.w) { o.pos = vec4f(0.0, 0.0, -1.0, 1.0); return o; }   // unused, or behind
  let atB = corner.x > 0.5;
  let clip = select(ca, cb, atB);
  let q = select(a, b, atB);
  let d = select(da, db, atB);
  let ahead = t.viewProj * vec4f(q.xyz + d.xyz * 8.0, 1.0);
  let px = 0.5 * t.view.xy;
  var dir = (ahead.xy / ahead.w - clip.xy / clip.w) * px;
  if (dot(dir, dir) < 1e-12) { dir = vec2f(1.0, 0.0); }
  let across = normalize(vec2f(-dir.y, dir.x));
  let k = clamp(t.view.z / clip.w, 0.0, t.look.w);
  let hw = 0.5 * t.look.x * k;
  let gs = max(t.look.z * k, 1e-3);
  let reach = hw + select(0.0, 2.6 * gs, t.look.y > 0.0) + 1.5;
  o.pos = vec4f(clip.xy + across * (corner.y * reach) / px * clip.w, clamp(clip.z, 0.0, clip.w), clip.w);
  o.light = c.rgb;
  o.u = q.w;
  o.v = corner.y * reach;
  o.w = vec2f(hw, gs);
  o.fade = d.w;
  o.id = c.w;
  return o;
}
fn pcg(x: u32) -> u32 {
  let s = x * 747796405u + 2891336453u;
  let m = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (m >> 22u) ^ m;
}
fn rnd(cell: f32, id: f32, k: u32) -> f32 {
  return f32(pcg(bitcast<u32>(i32(cell)) ^ pcg(u32(id) * 7u + k))) / 4294967295.0;
}
// A dash (cell of the line's dash pattern): its core's coverage and its glow, at x (in periods along the line) and
// px across; mm: mm per px along the line
fn dashAt(cell: f32, x: f32, across: f32, w: vec2f, mm: f32, id: f32) -> vec2f {
  let period = t.dash.x + t.dash.y;
  let len = t.dash.x * max(0.0, 1.0 + t.dash.z * (2.0 * rnd(cell, id, 2u) - 1.0));
  let room = max(period - len, 0.0);
  let x0 = 0.5 * room + (rnd(cell, id, 3u) - 0.5) * room * t.dash.z;
  let f = (x - cell) * period;
  let past = max(max(x0 - f, f - x0 - len), 0.0) / mm;                 // px beyond its ends
  let dd = length(vec2f(past, across));
  let lit = 1.0 - 0.8 * t.dash.z * rnd(cell, id, 4u);
  return vec2f(clamp(w.x + 0.5 - dd, 0.0, 1.0), t.look.y * exp(-dd * dd / (w.y * w.y))) * lit;
}
@fragment fn fs_main(i: VOut) -> @location(0) vec4f {
  let across = abs(i.v);
  let solid = vec2f(clamp(i.w.x + 0.5 - across, 0.0, 1.0), t.look.y * exp(-across * across / (i.w.y * i.w.y)));
  var lit = solid.x + solid.y;
  if (t.dash.w > 0.5) {
    let period = max(t.dash.x + t.dash.y, 1e-3);
    let mm = max(length(vec2f(dpdx(i.u), dpdy(i.u))), 1e-6);
    let x = i.u / period + rnd(0.0, i.id, 1u);
    let cell = floor(x);
    let p0 = dashAt(cell - 1.0, x, across, i.w, mm, i.id);
    let p1 = dashAt(cell, x, across, i.w, mm, i.id);
    let p2 = dashAt(cell + 1.0, x, across, i.w, mm, i.id);
    let exact = max(max(p0.x, p1.x), p2.x) + p0.y + p1.y + p2.y;
    let mean = lit * clamp((t.dash.x + 2.0 * i.w.x * mm) / period, 0.0, 1.0) * (1.0 - 0.4 * t.dash.z);
    lit = mix(mean, exact, smoothstep(1.5, 4.0, period / mm));
  }
  let light = i.light * lit * i.fade;
  return vec4f(light, clamp(max(max(light.r, light.g), light.b), 0.0, 1.0));
}`;

// The 3D card's target onto the canvas (premultiplied, over the page), with a soft shadow on the floor under it
const COMPOSE = /* wgsl */`
struct C { shadow: vec4f, k: vec4f }
@group(0) @binding(0) var<uniform> cm: C;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var ss: sampler;
fn ign2(q: vec2f) -> f32 { return fract(52.9829189 * fract(dot(q, vec2f(0.06711056, 0.00583715)))); }
fn shoulder2(c: vec3f) -> vec3f {
  let y = dot(c, vec3f(0.2126, 0.7152, 0.0722));
  if (y <= 0.82) { return c; }
  let t = 0.82 + 0.18 * (1.0 - exp((0.82 - y) / 0.18));
  return mix(c * (t / y), vec3f(t), clamp((y - 1.0) / 2.5, 0.0, 1.0));
}
fn srgb2(c: vec3f) -> vec3f { return select(1.055 * pow(c, vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308)); }
@fragment fn fs_main(@builtin(position) pos: vec4f, @location(0) uv: vec2f) -> @location(0) vec4f {
  let s = textureSampleLevel(scene, ss, uv, 0.0);
  var col = vec3f(0.0);
  if (s.a > 0.0) { col = srgb2(clamp(shoulder2(s.rgb / s.a), vec3f(0.0), vec3f(1.0))) + (ign2(pos.xy) - 0.5) / 255.0; }
  let d = (uv - cm.shadow.xy) / max(cm.shadow.zw, vec2f(1e-3));
  let sh = cm.k.x * exp(-2.2 * dot(d, d));
  return vec4f(col * s.a, s.a + (1.0 - s.a) * sh);
}`;

// ── Renderer ──
const toLin = (v) => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
const lin = (hex) => { const n = parseInt(String(hex).replace('#', ''), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => toLin(v / 255)); };
const RAD = Math.PI / 180;
const MAP = [2048, 1292];

// The back's text, set where the model has it (map px). The number spans the model's width (left to right edge) in
// four groups; the rest: [text, left, baseline, cap height]
const PAN = { text: '1122 3344 5566 7788', x0: 91, x1: 1649, base: 492, cap: 104 };
const BACK_TEXT = [['EXP', 149, 571, 34], ['07/28', 269, 654, 88], ['CVV', 788, 575, 34], ['459', 955, 654, 88]];
const NAME_AT = [78, 1128, 70];

// 4 × 4 matrices, column-major (WGSL's layout); clip depth 0..1
const mat = {
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
    return o;
  },
  apply(m, v) { return [0, 1, 2, 3].map((r) => m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r] * v[3]); },
  rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  scale(s) { return [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]; },
  translate(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; },
  perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, far / (near - far), -1, 0, 0, near * far / (near - far), 0];
  },
};

// The card as a mesh, in mm, centred, y up, front facing +z: CR80, 85.6 × 53.98 × 0.765 mm, corners 3.18 mm, and the
// rolled edge of the model (a 0.12 mm round into a straight wall). Vertices: position, normal, uv. The faces' uv is
// the maps' (the back's runs the other way, as it's seen from behind); the edge's uv is its direction along the edge.
function cardMesh() {
  const W = 85.6, H = 53.98, T = .765, R = 3.18, RE = .12, CS = 14, PS = 6, h = T / 2, D = Math.PI / 180;
  const ring = [];
  for (const [cx, cy, a0] of [[W / 2 - R, H / 2 - R, 0], [-W / 2 + R, H / 2 - R, 90], [-W / 2 + R, -H / 2 + R, 180], [W / 2 - R, -H / 2 + R, 270]]) {
    for (let k = 0; k <= CS; k++) { const a = (a0 + 90 * k / CS) * D; ring.push([cx + R * Math.cos(a), cy + R * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  }
  const n = ring.length;
  const uvOf = (x, y, back) => [back ? .5 - x / W : .5 + x / W, .5 - y / H];
  function face(z, nz, back) {
    const data = [0, 0, z, 0, 0, nz, ...uvOf(0, 0, back)], idx = [];
    for (const [x, y, nx, ny] of ring) { const px = x - nx * RE, py = y - ny * RE; data.push(px, py, z, 0, 0, nz, ...uvOf(px, py, back)); }
    for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + (i + 1) % n);
    return { data: new Float32Array(data), indices: new Uint16Array(idx) };
  }
  // The edge's profile from the front face round to the back: inset, z, normal (outward, up)
  const prof = [];
  for (let k = 0; k <= PS; k++) { const f = (90 - 90 * k / PS) * D; prof.push([RE - RE * Math.cos(f), h - RE + RE * Math.sin(f), Math.cos(f), Math.sin(f)]); }
  for (let k = 0; k <= PS; k++) { const f = -90 * k / PS * D; prof.push([RE - RE * Math.cos(f), -(h - RE) + RE * Math.sin(f), Math.cos(f), Math.sin(f)]); }
  const m = prof.length, data = [], idx = [];
  for (const [x, y, nx, ny] of ring) for (const [d, z, c, s] of prof) data.push(x - nx * d, y - ny * d, z, nx * c, ny * c, s, -ny, nx);
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) {
    const a = i * m + j, b = ((i + 1) % n) * m + j;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  return { front: face(h, 1, false), back: face(-h, -1, true), edge: { data: new Float32Array(data), indices: new Uint16Array(idx) } };
}

// ── A bent stack of cards ──
// Cards shingled face to face along a path: each one a step further along than the one under it and on top of it,
// leaning off the path enough to clear it, so every card shows a strip of its face and the last one all of it. The
// path (mm; camera toward +z) rises from near the camera and bends toward it and away again as it goes up: an S, seen
// from the side, which the stack's turn brings round to the view. Its sideways S (x) only counts with `sway`.
// Or, shape 'l': a stack that fell over. It lies along the ground from near the camera, bends up in one smooth curve
// and stands; `corner` is where along it the bend is (0..1), `radius` how wide (mm), `angle` how far it turns (deg).
export const STACK_LAYOUT = {
  path: [[0, -200, 250], [40, -171, 170], [60, -106, 115], [10, -21, 108], [-45, 63, 123], [-40, 143, 94], [0, 185, 20]],
  shape: 'l', corner: .59, radius: 222, angle: 82,
  // The stack's length along the path (mm; the path is scaled to it), how much of each card shows past the next (mm
  // along the path), and the least space between cards (mm). As many cards as fit the length at that reveal.
  length: 509, step: 17.55, gap: 0,
  sway: 0, bend: 0, twist: 0,                 // the path's side to side and its bends, scaled; turned about it (deg)
  // Card to card: lean off the path, beyond what keeps them clear of each other (deg); each card turned in its plane
  // (deg); moved sideways from the one before (mm); turned in its plane, first to last (deg); drift: 0, each card turns
  // with the path, so the sides stay flush, to 1, the cards stay level and step sideways as the path sways (a sheared
  // deck); a random turn (deg); the first card on top of the rest, each over the next (rather than the last on top)
  lean: 0, spin: 0, offset: 0, fan: 0, drift: 0, scatter: 0, first: true,
  mix: [59, 80, 56, 15, 40, 14],              // how much of each kind of card (STACK_KINDS), as shares of the sum
  turn: [-33, 33, 0],                         // the whole stack turned about its middle (deg): yaw, pitch, roll
  cardW: 260, persp: 12000,                   // the world (css px, the 3D card's): card width, camera distance
  fit: 3.4, skip: .15, shift: [-.03, -.46],   // share of the view the path fills (less its first part); moved by
                                              // (share of the view, x right, y down)
  // Light trails (see stackTrails): thin glowing lines beside the stack that follow its path and run on past its ends
  trails: {
    on: true, sides: 'both',                  // 'left', 'right' or 'both' (left: the cards' −x side)
    count: 38, width: 197,                    // lines on each side; how wide their band is (mm)
    distance: 6, height: -1, bank: -1,        // from the cards' edges, off their faces (mm); the band tilted up (deg)
    before: 1730, after: 1480,                // how far they run past the first and the last card (mm)
    wave: 0, wavelength: 1080, jitter: .56,   // the band's sway (mm) and its wavelength (mm); lines out of line (0..1)
    thickness: 1.05, dash: .2, gap: 2, variety: 1,  // px (at the middle card's depth); mm along the line; 0..1
    brightness: 1.9, glow: .24, glowSize: 2,  // light (×); a halo (×) and its size (px, like thickness)
    flicker: .56, fadeIn: 0, fadeOut: 3000,   // lines dimmer at random (0..1); fade at the ends (mm)
    seed: 15,
    // Colour: a showcase tone (assets/stage.css, which the page resolves into `colors`), 'slash' (all of them) or
    // 'custom'. Bands of colour across the lines (how many; blend 0 hard, 1 a gradient), whiter toward the cards
    // (core) and mixed at random
    palette: 'gold', colors: null, custom: ['#f4f5f8', '#a9bedb', '#d1ae7f'],
    bands: 12, blend: 1, core: .2, random: 1,
  },
};
// Cards that touch are kept this far apart (mm) all the same, so faces never share a depth
const STACK_EPS = .02;
// The kinds of card a stack mixes: each design in each finish
export const STACK_KINDS = [['lines', 'gold'], ['lines', 'silver'], ['lines', 'black'], ['platinum', 'gold'], ['platinum', 'silver'], ['platinum', 'black']];
const STACK_MAX = 192;
// A Catmull-Rom curve through the points, sampled finely, with its length so far at each sample
function pathOf(pts, per = 48) {
  const n = pts.length, P = [pts[0].map((v, j) => 2 * v - pts[1][j]), ...pts, pts[n - 1].map((v, j) => 2 * v - pts[n - 2][j])];
  const out = [];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < per; k++) {
    const t = k / per, t2 = t * t, t3 = t2 * t, a = P[i - 1], b = P[i], c = P[i + 1], d = P[i + 2];
    out.push([0, 1, 2].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
  }
  out.push(pts[n - 1].slice());
  const len = [0];
  for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1], out[i][2] - out[i - 1][2]));
  const at = (s) => {
    s = Math.min(Math.max(s, 0), len[len.length - 1]);
    let lo = 0, hi = len.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (len[mid] <= s) lo = mid; else hi = mid; }
    const f = (s - len[lo]) / Math.max(1e-6, len[hi] - len[lo]);
    return [0, 1, 2].map((j) => out[lo][j] + (out[hi][j] - out[lo][j]) * f);
  };
  return { at, total: len[len.length - 1] };
}
const v3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
// How far card B (above) clears card A (below), in mm, where one lies over the other: the least distance from A's top
// face up to B's underside, over a grid on each face (Infinity if they don't overlap). Cards: { P, X, Y, Z } in mm.
const CARD_HALF = [42.8, 26.99], CARD_T = .765;
function clearance(A, B) {
  let min = Infinity;
  for (const [lo, hi, up] of [[A, B, 1], [B, A, -1]]) {         // B's underside over A, then A's top under B
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) {
      const x = (i / 4 - 1) * CARD_HALF[0], y = (j / 2 - 1) * CARD_HALF[1];
      const q = v3.add(v3.add(hi.P, v3.add(v3.mul(hi.X, x), v3.mul(hi.Y, y))), v3.mul(hi.Z, -up * CARD_T / 2));
      const d = v3.sub(q, lo.P);
      if (Math.abs(v3.dot(d, lo.X)) > CARD_HALF[0] || Math.abs(v3.dot(d, lo.Y)) > CARD_HALF[1]) continue;
      min = Math.min(min, up * v3.dot(d, lo.Z) - CARD_T / 2);
    }
  }
  return min;
}
// Every card's model matrix (card mm to the world, column-major; STACK_MAX of them, the unused ones zero), its corners
// in the world, and the middle card's centre. The path is scaled to the stack's length, and the cards are spread
// along it, centred, as many as fit at the reveal: a bigger reveal means fewer cards, not a taller stack.
// Cards are rigid, so where the stack bends or twists, neighbours turn against each other and their far ends swing
// toward each other: there each card leans further off the path, enough that the gap between them covers that swing.
// Then every pair that overlaps is measured, and a card that would still touch the one under it is lifted off it.
// The matrices' spare row carries, per card, where the next card lies over its face and how close (the contact shadow).
// The L: along the ground (y 0) away from the camera, a bend of `angle` at `radius` around `corner`, then straight on
// up; sampled every couple of mm, at the stack's length
function lPath(o) {
  const th = Math.max(0, o.angle) * RAD, R = Math.max(1, Math.min(o.radius, th > 0 ? o.length / th : o.radius));
  const arc = R * th, a0 = Math.max(0, Math.min(o.length - arc, o.corner * o.length - arc / 2));
  const end = [0, R * (1 - Math.cos(th)), -a0 - R * Math.sin(th)];
  return Array.from({ length: 201 }, (_, i) => {
    const s = o.length * i / 200;
    if (s <= a0) return [0, 0, -s];
    if (s <= a0 + arc) { const f = (s - a0) / R; return [0, R * (1 - Math.cos(f)), -a0 - R * Math.sin(f)]; }
    return [0, end[1] + (s - a0 - arc) * Math.sin(th), end[2] - (s - a0 - arc) * Math.cos(th)];
  });
}
function stackLayout(o = STACK_LAYOUT) {
  const count = Math.max(2, Math.min(STACK_MAX, Math.floor(o.length / o.step + 1e-6) + 1));
  const n = o.path.length, a = o.path[0], b = o.path[n - 1];
  const pts = o.shape === 'l' ? lPath(o) : o.path.map((q, i) => {
    const c = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * i / (n - 1));                  // the straight line
    return [c[0] + (q[0] - c[0]) * o.sway, c[1] + (q[1] - c[1]) * o.bend, c[2] + (q[2] - c[2]) * o.bend];
  });
  const last = count - 1, s0 = Math.max(0, (o.length - last * o.step) / 2), per = o.shape === 'l' ? 4 : 48;
  const path = pathOf(pts.map((q) => v3.mul(q, o.length / pathOf(pts, per).total)), per), sc = o.cardW / 85.6;
  const mid = path.at(o.length / 2);
  const spin = o.spin * RAD, along = (k) => k / last - .5;
  const rot = (u, v, t) => [v3.add(v3.mul(u, Math.cos(t)), v3.mul(v, Math.sin(t))), v3.sub(v3.mul(v, Math.cos(t)), v3.mul(u, Math.sin(t)))];

  // The path's frame at s: X across, T along, N off the faces (toward the next card)
  function frameAt(s) {
    const t = v3.norm(v3.sub(path.at(s + 1), path.at(s - 1)));
    const Xf = v3.norm(v3.sub([1, 0, 0], v3.mul(t, t[0])));            // square to the path
    let X = v3.norm(v3.add(v3.mul([1, 0, 0], o.drift), v3.mul(Xf, 1 - o.drift)));
    const T = v3.norm(v3.sub(t, v3.mul(X, v3.dot(t, X))));
    [X] = rot(X, v3.cross(X, T), o.twist * RAD * (s / o.length - .5));
    return { c: path.at(s), X, T, N: v3.cross(X, T) };
  }
  const fr = Array.from({ length: count }, (_, k) => frameAt(s0 + k * o.step));
  // The lean each card needs: the gap to its neighbours (step × sin lean) has to hold the card and cover the swing of
  // their ends (the angle between them × the card's half length along the path); smoothed, plus the lean asked for
  const reach = .5 * (Math.abs(Math.cos(spin)) * 2 * CARD_HALF[1] + Math.abs(Math.sin(spin)) * 2 * CARD_HALF[0]) + 1;
  const turnOf = (p, q) => Math.acos(Math.min(1, v3.dot(p.N, q.N)));
  const need = fr.map((f, k) => {
    const swing = Math.max(turnOf(f, fr[Math.min(k + 1, last)]), turnOf(f, fr[Math.max(k - 1, 0)]));
    return Math.asin(Math.min(.98, (CARD_T + o.gap + STACK_EPS + swing * reach) / o.step));
  });
  const wide = need.map((_, k) => Math.max(...need.slice(Math.max(0, k - 3), k + 4)));
  const lean = wide.map((_, k) => {
    const w = wide.slice(Math.max(0, k - 3), k + 4);
    return Math.min(85 * RAD, w.reduce((s, v) => s + v, 0) / w.length + o.lean * RAD);
  });

  // Which way the cards lie on each other: with the last on top (up = 1) each card's far end dips under the next one;
  // with the first on top (up = -1) its near end dips under the one before
  const up = o.first ? -1 : 1;
  let seed = 11;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) - .5;
  const cards = fr.map((f, k) => {
    const Y0 = v3.sub(v3.mul(f.T, Math.cos(lean[k])), v3.mul(f.N, up * Math.sin(lean[k])));
    const Z = v3.cross(f.X, Y0);
    const [X, Y] = rot(f.X, Y0, spin + o.fan * RAD * along(k) + rnd() * 2 * o.scatter * RAD);
    return { P: v3.add(f.c, v3.mul(f.X, (k - last / 2) * o.offset)), X, Y, Z };
  });
  // Lift any card that would still touch one under it (those near enough along the path to overlap), from the bottom
  // card up
  const J = Math.min(32, Math.ceil(2 * (reach + 2) / o.step) + 1), want = o.gap + STACK_EPS;
  const order = Array.from({ length: count }, (_, i) => (up > 0 ? i : last - i));
  let clear = Infinity;
  for (let i = 1; i < count; i++) {
    const c = cards[order[i]];
    for (let pass = 0; pass < 3; pass++) {
      let worst = Infinity;
      for (let j = Math.max(0, i - J); j < i; j++) worst = Math.min(worst, clearance(cards[order[j]], c));
      if (worst >= want * .999 || pass === 2) { clear = Math.min(clear, worst); break; }
      c.P = v3.add(c.P, v3.mul(c.Z, want - worst + .01));
    }
  }

  const [yaw = 0, pitch = 0, roll = 0] = o.turn || [];
  const cz = Math.cos(roll * RAD), sz = Math.sin(roll * RAD);
  const R = mat.mul([cz, sz, 0, 0, -sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], mat.mul(mat.rotY(yaw * RAD), mat.rotX(pitch * RAD)));
  const turn = (q) => mat.apply(R, [...q, 0]).slice(0, 3);
  const shadow = Math.pow(Math.abs(Math.cos(spin)), 4);
  const models = new Float32Array(16 * STACK_MAX);
  cards.forEach((c, k) => {
    // The contact shadow: the edge of the card over this one (the next one's near edge, or with the first on top the
    // one before's far edge) across this face (v), how soft (v; negative: the face shows on the other side of it) and
    // how dark, by its height over it
    let ao = [1, .03, 0];
    const over = cards[k + up];
    if (over) {
      const e = v3.sub(v3.add(over.P, v3.add(v3.mul(over.Y, -up * CARD_HALF[1]), v3.mul(over.Z, -CARD_T / 2))), c.P);
      const h = Math.max(0, v3.dot(e, c.Z) - CARD_T / 2);
      ao = [.5 - v3.dot(e, c.Y) / (2 * CARD_HALF[1]), up * (1.2 + .6 * h) / (2 * CARD_HALF[1]), shadow * Math.exp(-h / 8)];
    }
    const X = turn(c.X), Y = turn(c.Y), Z = turn(c.Z), P = turn(v3.mul(v3.sub(c.P, mid), sc));
    models.set([...v3.mul(X, sc), ao[0], ...v3.mul(Y, sc), ao[1], ...v3.mul(Z, sc), ao[2], ...P, 1], 16 * k);
  });
  // What the view is fitted to: a card-sized frame every so often along the path (less its first part), so the
  // reveal, the gap and the cards' lean and turns don't change the framing
  const bounds = [];
  for (let i = 0; i <= 48; i++) {
    const f = frameAt(o.length * (o.skip + (1 - o.skip) * i / 48)), P = turn(v3.mul(v3.sub(f.c, mid), sc));
    const X = turn(f.X), T = turn(f.T);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      bounds.push([0, 1, 2].map((j) => P[j] + (X[j] * x * CARD_HALF[0] + T[j] * y * CARD_HALF[1]) * sc));
    }
  }
  // Which kind each card is: the shares of the mix, spread through the stack at random but kept where they are as the
  // shares change (each card has a fixed place in a shuffled order; the shares cut that order into runs)
  const weights = STACK_KINDS.map((_, i) => Math.max(0, +((o.mix || [])[i]) || 0));
  const sum = weights.reduce((s, v) => s + v, 0) || (weights[1] = 1);
  const cut = []; weights.reduce((s, v) => (cut.push((s + v) / sum), s + v), 0);
  const rank = Array.from({ length: count }, (_, i) => i);
  let mseed = 23;
  for (let i = count - 1; i > 0; i--) {
    mseed = (mseed * 1664525 + 1013904223) >>> 0;
    const j = mseed % (i + 1);
    [rank[i], rank[j]] = [rank[j], rank[i]];
  }
  const kinds = rank.map((r) => { const u = (r + .5) / count; const t = cut.findIndex((c) => u < c); return t < 0 ? cut.length - 1 : t; });
  const m = (count / 2) | 0;
  // How far from its middle the stack reaches at most (world px): half its length and a card's diagonal, with room
  const extent = (o.length / 2 + 60) * sc * 1.25;
  // The path for the light trails: its frame anywhere along it, and from its mm to the world
  const route = { frameAt, at: path.at, length: o.length, toWorld: (q) => turn(v3.mul(v3.sub(q, mid), sc)), turn, sc, s0, last };
  return { models, bounds, kinds, middle: Array.from(models.subarray(16 * m + 12, 16 * m + 15)), count, clear, extent, route };
}

// ── Light trails ──
// Thin glowing lines beside the stack, like streaks of light along a road: they follow its path (S or L, its twist,
// drift and offset, in its frames) and run on straight past its ends. On one side or both, `count` lines across a band
// `width` mm wide, `distance` mm out from the cards' edges and `height` mm off their faces, the band banked `bank` deg
// about its inner edge; swaying together (`wave`) and each a little out of line (`jitter`).
// Each line is a strip of short segments, one instance each (20 floats): its two ends in the world and mm along the
// line [a, b], the line's direction at each end and how faded it is there [da, db], its light (linear) and id [c].
const TRAIL_LINES = 96;            // per side, at most
const TRAIL_SEGS = 49152;          // segments, every line together
const rgbOf = (c) => (Array.isArray(c) ? c.map((v) => toLin(v / 255)) : lin(c));
function stackTrails(lay, o) {
  const tr = o.trails;
  if (!tr || !tr.on || !(tr.brightness > 0)) return { data: null, count: 0 };
  const { frameAt, at, length: len, toWorld, turn, sc, s0, last } = lay.route;
  const sides = tr.sides === 'left' ? [-1] : tr.sides === 'right' ? [1] : [-1, 1];
  const n = Math.max(1, Math.min(TRAIL_LINES, Math.round(tr.count))), lines = n * sides.length;
  const before = Math.max(0, tr.before), after = Math.max(0, tr.after), total = len + before + after;
  const fine = tr.wave > 0 ? Math.max(1.5, Math.min(6, tr.wavelength / 12)) : 6;               // mm per segment
  const K = Math.max(8, Math.min(Math.floor(TRAIL_SEGS / lines), Math.ceil(total / fine))), K1 = K + 1;
  // The path's frame at every sample, in the world (shared by the lines: the turn is linear, so a line's point is its
  // centre plus its across and off-face mm along those); past the ends, straight on along the end's direction
  const t0 = v3.norm(v3.sub(at(1), at(0))), t1 = v3.norm(v3.sub(at(len), at(len - 1)));
  const spin = o.spin * RAD, edge = Math.abs(Math.cos(spin)) * CARD_HALF[0] + Math.abs(Math.sin(spin)) * CARD_HALF[1];
  const S = new Float64Array(K1), SW = new Float64Array(K1), C = new Float64Array(3 * K1), XW = new Float64Array(3 * K1), NW = new Float64Array(3 * K1);
  for (let j = 0; j <= K; j++) {
    const s = -before + total * j / K, sa = Math.min(Math.max(s, 0), len), f = frameAt(sa);
    const c = s < 0 ? v3.add(f.c, v3.mul(t0, s)) : s > len ? v3.add(f.c, v3.mul(t1, s - len)) : f.c;
    const step = ((sa - s0) / o.step - last / 2) * o.offset;                  // the cards' sideways step (Offset)
    C.set(toWorld(v3.add(c, v3.mul(f.X, step))), 3 * j);
    XW.set(v3.mul(turn(f.X), sc), 3 * j); NW.set(v3.mul(turn(f.N), sc), 3 * j);
    S[j] = s; SW[j] = tr.wave * Math.sin(2 * Math.PI * s / Math.max(1, tr.wavelength));
  }
  const pal = (tr.colors && tr.colors.length ? tr.colors : tr.custom || ['#ffffff']).map((c) => {
    const l = rgbOf(c), m = Math.max(l[0], l[1], l[2], 1e-4);
    return l.map((v) => v / m);                                               // each colour at full strength
  });
  const P = pal.length, bank = tr.bank * RAD, gap = n > 1 ? tr.width / (n - 1) : 0, jit = tr.jitter * Math.max(gap, 2);
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  let seed = (tr.seed | 0) * 7919 + 17;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const data = new Float32Array(20 * lines * K), W = new Float64Array(3 * K1), D = new Float64Array(3 * K1), us = new Float64Array(K1);
  let q = 0, id = 0;
  for (const side of sides) for (let i = 0; i < n; i++, id++) {
    const r = Array.from({ length: 7 }, rnd);
    const out = i * gap + (r[0] - .5) * jit;                                  // from the band's inner edge (mm)
    const a0 = edge + tr.distance + out * Math.cos(bank), h0 = tr.height + out * Math.sin(bank) + (r[1] - .5) * jit * .5;
    // Its points in the world, how far along it each is (mm) and its direction there
    for (let j = 0; j <= K; j++) {
      const wob = jit ? jit * .35 * (Math.sin(S[j] / 70 + r[2] * 40) * .6 + Math.sin(S[j] / 29 + r[3] * 40) * .4) : 0;
      const x = side * (a0 + wob) + SW[j];
      for (let e = 3 * j; e < 3 * j + 3; e++) W[e] = C[e] + XW[e] * x + NW[e] * h0;
    }
    for (let j = 1; j <= K; j++) us[j] = us[j - 1] + Math.hypot(W[3 * j] - W[3 * j - 3], W[3 * j + 1] - W[3 * j - 2], W[3 * j + 2] - W[3 * j - 1]) / sc;
    for (let j = 0; j <= K; j++) {
      const a = 3 * Math.max(0, j - 1), b = 3 * Math.min(K, j + 1);
      const dx = W[b] - W[a], dy = W[b + 1] - W[a + 1], dz = W[b + 2] - W[a + 2], l = Math.hypot(dx, dy, dz) || 1;
      D[3 * j] = dx / l; D[3 * j + 1] = dy / l; D[3 * j + 2] = dz / l;
    }
    const U = us[K], fin = Math.max(1e-3, tr.fadeIn), fout = Math.max(1e-3, tr.fadeOut);
    // Its colour: bands across the lines (inner to outer), blended, mixed at random, whiter toward the cards
    const b = Math.max(0, i / n * tr.bands + (r[4] - .5) * 2 * tr.random), k = Math.floor(b);
    const c0 = pal[k % P], c1 = pal[(k + 1) % P], mixk = tr.blend * (b - k);
    const white = tr.core * (1 - ease(n > 1 ? i / (n - 1) / .35 : 0));
    const lum = tr.brightness * (1 - tr.flicker * r[5]);
    const light = [0, 1, 2].map((ch) => ((c0[ch] + (c1[ch] - c0[ch]) * mixk) * (1 - white) + white) * lum);
    const fade = (u) => ease(u / fin) * ease((U - u) / fout);
    const tag = 1 + id + 256 * (tr.seed | 0);
    for (let j = 0; j < K; j++, q++) {
      const o20 = 20 * q, A = 3 * j, B = 3 * j + 3;
      data[o20] = W[A]; data[o20 + 1] = W[A + 1]; data[o20 + 2] = W[A + 2]; data[o20 + 3] = us[j];
      data[o20 + 4] = W[B]; data[o20 + 5] = W[B + 1]; data[o20 + 6] = W[B + 2]; data[o20 + 7] = us[j + 1];
      data[o20 + 8] = D[A]; data[o20 + 9] = D[A + 1]; data[o20 + 10] = D[A + 2]; data[o20 + 11] = fade(us[j]);
      data[o20 + 12] = D[B]; data[o20 + 13] = D[B + 1]; data[o20 + 14] = D[B + 2]; data[o20 + 15] = fade(us[j + 1]);
      data[o20 + 16] = light[0]; data[o20 + 17] = light[1]; data[o20 + 18] = light[2]; data[o20 + 19] = tag;
    }
  }
  return { data, count: q };
}

export async function start({ name = 'Bessie Cooper' } = {}) {
  if (!navigator.gpu) throw new Error('WebGPU is not available');
  const [V, { prepareShader }] = await Promise.all([import(VGPU), import(PREPARE)]);
  const gpu = await V.init();
  gpu.onError((e) => console.error('[metal]', e));
  const samp = V.sampler(gpu, { magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge' });
  const shader = prepareShader(COMMON + FACE);
  const blank = V.texture(gpu, { kind: '2d', size: [1, 1], format: 'rgba8unorm', usage: ['texture_binding', 'copy_dst'], label: 'blank' });

  const font = new FontFace('CardInter', `url(${INTER})`, { weight: '100 900' });
  const fontIn = font.load().then((f) => { document.fonts.add(f); }, () => {});

  // A texture from an image, with every mip level drawn from the one above; `draw` can paint into the full size first
  async function upload(file, { srgb = false, draw } = {}) {
    const blob = await (await fetch(CARDS + file)).blob();
    const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const w = bmp.width, h = bmp.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.drawImage(bmp, 0, 0);
    if (draw) await draw(g);
    const levels = Math.floor(Math.log2(Math.max(w, h))) + 1;
    const t = V.texture(gpu, { kind: '2d', size: [w, h], format: srgb ? 'rgba8unorm-srgb' : 'rgba8unorm', mipLevelCount: levels,
      usage: ['texture_binding', 'copy_dst', 'render_attachment'], label: file });
    let src = c;
    for (let l = 0; l < levels; l++) {
      const lw = Math.max(1, w >> l), lh = Math.max(1, h >> l);
      if (l) {
        const n = document.createElement('canvas'); n.width = lw; n.height = lh;
        const ng = n.getContext('2d'); ng.imageSmoothingQuality = 'high'; ng.drawImage(src, 0, 0, lw, lh);
        src = n;
      }
      gpu.gpu.queue.copyExternalImageToTexture({ source: src }, { texture: t.gpu, mipLevel: l }, [lw, lh]);
    }
    return t;
  }
  // The back's text, raised (as high as the stripe's plate) and printed
  async function backText(g) {
    await fontIn;
    g.fillStyle = 'rgb(234, 255, 0)';
    g.textBaseline = 'alphabetic';
    g.letterSpacing = '0px';
    const font = (cap) => { g.font = `500 ${(cap / .727).toFixed(2)}px CardInter, Inter, sans-serif`; };
    // Tabular figures: every digit in a cell as wide as the widest one, centred in it (a canvas can't turn on the
    // font's tnum), and anything else at its own width. gap: extra space at each space
    const cellOf = () => Math.max(...'0123456789'.split('').map((d) => g.measureText(d).width));
    const tab = (text, x, base, gap = 0) => {
      const cell = cellOf();
      for (const ch of text) {
        const w = g.measureText(ch).width;
        if (/\d/.test(ch)) { g.fillText(ch, x + (cell - w) / 2, base); x += cell; } else if (ch === ' ') x += gap;
        else { g.fillText(ch, x, base); x += w; }
      }
    };
    font(PAN.cap);
    const digits = PAN.text.replace(/\D/g, '').length, spaces = PAN.text.split(' ').length - 1;
    tab(PAN.text, PAN.x0, PAN.base, (PAN.x1 - PAN.x0 - digits * cellOf()) / spaces);
    for (const [text, x, base, cap] of BACK_TEXT) { font(cap); tab(text, x, base); }
    font(NAME_AT[2]);
    g.fillText(String(name).toUpperCase(), NAME_AT[0], NAME_AT[1]);
  }
  const cache = new Map();
  const want = (key, file, opts) => { if (!cache.has(key)) cache.set(key, { tex: null, p: upload(file, opts).then((t) => { cache.get(key).tex = t; return t; }) }); return cache.get(key); };
  const SOURCES = {
    front: () => want('front', 'metal-front.png'),
    back: () => want('back', 'metal-back.png', { draw: backText }),
    ink: () => want('ink', 'platinum-ink.png'),
    dove: () => want('dove', 'dove.png'),
    face: (m) => want('face-' + m, `platinum-${m}-face.jpg`, { srgb: true }),
    backArt: (m) => want('back-' + m, `back-${m}.jpg`, { srgb: true }),
  };
  // Which textures a face needs: [geo, art, mask]
  function sources(design, side, m) {
    if (design === 'lines') return [side === 'front' ? SOURCES.front() : SOURCES.back(), null, null];
    return side === 'front' ? [SOURCES.front(), SOURCES.face(m), SOURCES.ink()] : [SOURCES.front(), SOURCES.backArt(m), SOURCES.dove()];
  }

  let look = readLook();
  const faces = new Set();
  let raf = 0;
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; flush(); }); };

  function face(canvas) {
    const surf = V.surface(gpu, canvas, { size: [2, 2], autoResize: false, alphaMode: 'opaque', label: 'card' });
    const fx = V.effect(gpu, shader, { label: 'card', set: { samp, geo: blank, art: blank, mask: blank } });
    const st = { design: 'platinum', material: 'gold', side: 'front', turn: 0, lift: [0, 0], cam: [0, 0, 1600], card: [400, 252],
      size: [2, 2], visible: true, dirty: true, ready: false, bound: null };
    const F = {
      canvas,
      // Pose and what it shows: { design, material, side, turn (deg), lift: [up, toward camera] (px), cam: [x, y, distance] (px), card: [w, h] (css px), visible }
      set(o) {
        let ch = false;
        for (const [k, v] of Object.entries(o)) {
          const old = st[k];
          const same = Array.isArray(v) ? Array.isArray(old) && v.every((x, i) => x === old[i]) : v === old;
          if (!same) { st[k] = Array.isArray(v) ? v.slice() : v; ch = true; }
        }
        if (ch) { st.dirty = true; if ('design' in o || 'material' in o || 'side' in o) bind(); }
        return F;
      },
      // Size of the canvas in device px for a face of cssW × cssH, at most maxDpr per css px and about maxPx in all
      resize(cssW, cssH, { maxDpr = 2, maxPx = 1.6e6 } = {}) {
        const k = Math.min(maxDpr, devicePixelRatio || 1, Math.sqrt(maxPx / Math.max(1, cssW * cssH)));
        const w = Math.max(2, Math.round(cssW * k)), h = Math.max(2, Math.round(cssH * k));
        if (w !== st.size[0] || h !== st.size[1]) { st.size = [w, h]; surf.resize([w, h]); st.dirty = true; }
        return F;
      },
      get ready() { return st.ready; },
      // Whether the canvas holds a drawing of what the face shows now
      get shows() { return st.ready && st.drawn === st.bound; },
      get state() { return st; },
      draw() { flush(); return F; },
      destroy() { faces.delete(F); surf.dispose && surf.dispose(); },
    };
    function bind() {
      const key = st.design + st.side + st.material;
      st.bound = key; st.ready = false;
      const src = sources(st.design, st.side, st.material);
      Promise.all(src.map((s) => (s ? s.p : null))).then(([geo, art, mask]) => {
        if (st.bound !== key) return;
        fx.set({ geo, art: art || blank, mask: mask || blank });
        st.ready = true; st.dirty = true; later();
        if (F.onready) F.onready();
      }, (e) => console.error('[metal] texture', e));
    }
    F.apply = () => {
      const mode = st.design === 'lines' ? (st.side === 'front' ? 0 : 1) : (st.side === 'front' ? 2 : 3);
      fx.set({ p: params(st.material, {
        res: [st.size[0], st.size[1], MAP[0], MAP[1]],
        card: [st.card[0], st.card[1], mode, 0],
        pose: [st.turn * RAD, st.lift[0], st.lift[1], st.cam[2]],
        cam: [st.cam[0], st.cam[1], look.soften, look.depth],
      }) });
    };
    F.surf = surf; F.fx = fx;
    faces.add(F);
    bind();
    return F;
  }

  // The shader's settings for one material, with the pose fields given
  function params(m, pose) {
    const L = look, M = (id) => L[m + '.' + id];
    return {
      ...pose,
      key: [L.keyAz * RAD, L.keyEl * RAD, L.keyLen * RAD / 2, L.key],
      fill: [L.fillAz * RAD, L.fillEl * RAD, L.keyLen * RAD / 2, L.fill],
      lamp: [L.keySize, L.keySize * 1.4, 2600, L.exposure],
      env: [L.front, L.top, L.floor, L.cavity],
      brush: [0, 0, L.holo, L.art],
      metal: [...lin(M('color')), M('matte')],
      recess: [...lin(M('lines')), M('linesRough')],
      chip: [...lin(M('chip')), L.chipRough],
      ink: [...lin(M('ink')), L.inkRough],
      stripe: [...lin(L.stripe), L.stripeRough],
      room: [L.sides, PLASTIC[m] ? 1 : 0, PLASTIC[m] ? M('sheen') : 1, 0],
      finish: [L.powder, L.powderSize, L.flakes, PLASTIC[m] ? 1 : M('coat')],
    };
  }

  // ── The 3D card ──
  // A real card: both faces and the rolled edge as a mesh, drawn with a camera. World units are css px, like the flat
  // faces' room, so the lights mean the same; the card is cardW px wide. Turn on Y (yaw) and tilt on X (pitch).
  let mesh = null, meshShader = null, composeShader = null;
  function card3d(canvas) {
    if (!mesh) {
      const g = cardMesh();
      mesh = Object.fromEntries(Object.entries(g).map(([k, v]) => [k, V.geometry(gpu, {
        buffers: [{ data: v.data, attributes: { position: 'float32x3', normal: 'float32x3', uv: 'float32x2' } }], indices: v.indices })]));
      meshShader = prepareShader(COMMON + MESH);
      composeShader = prepareShader(COMPOSE);
    }
    const surf = V.surface(gpu, canvas, { size: [2, 2], autoResize: false, alphaMode: 'premultiplied', label: 'card3d' });
    const scene = V.target(gpu, { size: [2, 2], format: 'rgba16float', depth: true, msaa: true, label: 'card3d-scene' });
    const part = (geom, label) => V.draw(gpu, { shader: meshShader, geometry: geom, cull: 'none', label });
    const D = { front: part(mesh.front, 'card-front'), back: part(mesh.back, 'card-back'), edge: part(mesh.edge, 'card-edge') };
    for (const d of Object.values(D)) d.set({ samp, geo: blank, art: blank, mask: blank });
    const compose = V.effect(gpu, composeShader, { label: 'card3d-compose', set: { scene, ss: samp } });
    const st = { design: 'platinum', material: 'gold', yaw: 0, pitch: 0, cardW: 400, view: [800, 600], persp: 1600,
      size: [2, 2], dirty: true, ready: [false, false], bound: null, drawn: null, visible: true };
    const C = {
      canvas,
      // { design, material, yaw, pitch (deg), cardW (css px), view: [w, h] (css px), persp (px) }
      set(o) {
        let ch = false;
        for (const [k, v] of Object.entries(o)) {
          const old = st[k];
          const same = Array.isArray(v) ? Array.isArray(old) && v.every((x, i) => x === old[i]) : v === old;
          if (!same) { st[k] = Array.isArray(v) ? v.slice() : v; ch = true; }
        }
        if (ch) { st.dirty = true; if ('design' in o || 'material' in o) bind(); }
        return C;
      },
      resize(cssW, cssH, { maxDpr = 2, maxPx = 2.6e6 } = {}) {
        const k = Math.min(maxDpr, devicePixelRatio || 1, Math.sqrt(maxPx / Math.max(1, cssW * cssH)));
        const w = Math.max(2, Math.round(cssW * k)), h = Math.max(2, Math.round(cssH * k));
        if (w !== st.size[0] || h !== st.size[1]) { st.size = [w, h]; surf.resize([w, h]); scene.resize([w, h]); st.dirty = true; }
        return C;
      },
      get shows() { return st.ready[0] && st.ready[1] && st.drawn === st.bound; },
      get state() { return st; },
    };
    function bind() {
      const key = st.design + st.material;
      st.bound = key; st.ready = [false, false];
      ['front', 'back'].forEach((side, i) => {
        Promise.all(sources(st.design, side, st.material).map((s) => (s ? s.p : null))).then(([geo, art, mask]) => {
          if (st.bound !== key) return;
          D[side].set({ geo, art: art || blank, mask: mask || blank });
          st.ready[i] = true; st.dirty = true; later();
          if (C.onready) C.onready();
        }, (e) => console.error('[metal] texture', e));
      });
    }
    C.render = (fr) => {
      const [vw, vh] = st.view, s = st.cardW / 85.6;
      const model = mat.mul(mat.rotY(st.yaw * RAD), mat.mul(mat.rotX(st.pitch * RAD), mat.scale(s)));
      const eye = [0, 0, st.persp];
      const proj = mat.perspective(2 * Math.atan(vh / 2 / st.persp), vw / vh, st.persp * .25, st.persp * 4);
      const viewProj = mat.mul(proj, mat.translate(0, 0, -st.persp));
      const m = { viewProj, model, eye: [...eye, 1] };
      const pose = (mode, w) => params(st.material, {
        res: [st.size[0], st.size[1], MAP[0], MAP[1]], card: [st.cardW, st.cardW / 1.586, mode, w],
        pose: [0, 0, 0, st.persp], cam: [0, 0, look.soften, look.depth] });
      const lines = st.design === 'lines';
      D.front.set({ m, p: pose(lines ? 0 : 2, 0) });
      D.back.set({ m, p: pose(lines ? 1 : 3, 0) });
      D.edge.set({ m, p: pose(4, look.edgeRough) });
      compose.set({ cm: shadowOf(model, viewProj) });
      fr.pass({ target: scene, clear: [0, 0, 0, 0], clearDepth: 1 }, (ps) => { ps.draw(D.front); ps.draw(D.back); ps.draw(D.edge); });
      fr.pass(surf, compose);
    };
    cards.add(C);
    bind();
    return C;
  }
  // A soft shadow on the floor under the card: from where its corners land on screen
  function shadowOf(model, viewProj) {
    const pts = [[-42.8, -27, 0], [42.8, -27, 0], [-42.8, 27, 0], [42.8, 27, 0]].map((q) => {
      const c = mat.apply(viewProj, mat.apply(model, [...q, 1]));
      return [(c[0] / c[3]) * .5 + .5, .5 - (c[1] / c[3]) * .5];
    });
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys), y0 = Math.min(...ys);
    return { shadow: [(x0 + x1) / 2, y1 + (y1 - y0) * .16 + .02, Math.max(.02, (x1 - x0) * .46), Math.max(.012, (y1 - y0) * .07 + .012)], k: [.6, 0, 0, 0] };
  }
  const cards = new Set();

  // ── A bent stack of cards ──
  // STACK_LAYOUT's cards into a target with depth and MSAA, composited onto a premultiplied canvas without a shadow.
  // Each of the six kinds of card (STACK_KINDS) has three instanced draws (fronts, backs, edges) holding just its own
  // cards; a kind's maps load once it has any. Fitted to the view: the path, less its first part, fills `fit` of it,
  // centred, then moved by `shift`. A new layout only rewrites the cards' matrices. Drawn only when asked (draw()), so
  // the page decides when; draw() returns false until the maps of every kind in the stack are in.
  let stackShader = null, trailShader = null;
  function stack(canvas, { design, material, layout: given } = {}) {
    if (!stackShader) { stackShader = prepareShader(COMMON + STACK); composeShader = composeShader || prepareShader(COMPOSE); }
    // design and material: a stack of just that card, unless the layout gives a mix
    const only = STACK_KINDS.findIndex(([d, m]) => d === design && m === material);
    const base = only < 0 ? STACK_LAYOUT : { ...STACK_LAYOUT, mix: STACK_KINDS.map((_, i) => (i === only ? 1 : 0)) };
    // Changes over the defaults, the trails' one by one
    const merge = (o) => ({ ...base, ...o, trails: { ...base.trails, ...(o && o.trails) } });
    let layout = merge(given), lay = stackLayout(layout);
    const g = cardMesh(), at = (location, format) => ({ format, location });
    const kinds = STACK_KINDS.map(([design, material]) => {
      const geoms = [];
      const part = (v, label) => {
        const geometry = V.geometry(gpu, { indices: v.indices, buffers: [
          { data: v.data, attributes: { position: at(0, 'float32x3'), normal: at(1, 'float32x3'), uv: at(2, 'float32x2') } },
          { stepMode: 'instance', data: new Float32Array(16 * STACK_MAX),
            attributes: { m0: at(3, 'float32x4'), m1: at(4, 'float32x4'), m2: at(5, 'float32x4'), m3: at(6, 'float32x4') } },
        ] });
        geoms.push(geometry);
        return V.draw(gpu, { shader: stackShader, geometry, instances: STACK_MAX, cull: 'none', label: `stack-${design}-${material}-${label}` });
      };
      const D = { front: part(g.front, 'front'), back: part(g.back, 'back'), edge: part(g.edge, 'edge') };
      for (const d of Object.values(D)) d.set({ samp, geo: blank, art: blank, mask: blank });
      return { design, material, D, geoms, n: 0, loading: false, ready: false };
    });
    // Each card's matrix into its kind's instances (packed; the rest zero), and any kind now in use loading its maps
    function place() {
      const packed = kinds.map(() => new Float32Array(16 * STACK_MAX));
      kinds.forEach((k) => { k.n = 0; });
      for (let i = 0; i < lay.count; i++) {
        const t = lay.kinds[i];
        packed[t].set(lay.models.subarray(16 * i, 16 * i + 16), 16 * kinds[t].n++);
      }
      kinds.forEach((k, t) => { k.geoms.forEach((x) => x.buffers[1].write(packed[t])); if (k.n) load(k); });
    }
    function load(k) {
      if (k.loading) return;
      k.loading = true;
      const side = (s) => Promise.all(sources(k.design, s, k.material).map((x) => (x ? x.p : null)));
      Promise.all([side('front'), side('back')]).then(([[g0, a0, m0], [g1, a1, m1]]) => {
        k.D.front.set({ geo: g0, art: a0 || blank, mask: m0 || blank });
        k.D.back.set({ geo: g1, art: a1 || blank, mask: m1 || blank });
        k.ready = true;
        if (S.ready && S.onready) S.onready();
      }, (e) => console.error('[metal] texture', e));
    }
    // The light trails' segments (stackTrails) into their instances; their draw is made the first time there are any
    let trails = { count: 0 }, trailDraw = null, trailGeom = null;
    function placeTrails() {
      trails = stackTrails(lay, layout);
      if (!trails.count) return;
      if (!trailDraw) {
        trailShader = trailShader || prepareShader(TRAILS);
        trailGeom = V.geometry(gpu, { indices: new Uint16Array([0, 2, 1, 1, 2, 3]), buffers: [
          { data: new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), attributes: { corner: at(0, 'float32x2') } },
          { stepMode: 'instance', data: new Float32Array(20 * TRAIL_SEGS),
            attributes: { a: at(1, 'float32x4'), b: at(2, 'float32x4'), da: at(3, 'float32x4'), db: at(4, 'float32x4'), c: at(5, 'float32x4') } },
        ] });
        trailDraw = V.draw(gpu, { shader: trailShader, geometry: trailGeom, cull: 'none', label: 'stack-trails',
          blend: { color: { src: 'one', dst: 'one' }, alpha: { src: 'one', dst: 'one-minus-src-alpha' } },
          depth: { write: false, compare: 'less-equal' } });
      }
      trailGeom.buffers[1].write(trails.data);
    }
    const surf = V.surface(gpu, canvas, { size: [2, 2], autoResize: false, alphaMode: 'premultiplied', label: 'stack' });
    const scene = V.target(gpu, { size: [2, 2], format: 'rgba16float', depth: true, msaa: true, label: 'stack-scene' });
    const compose = V.effect(gpu, composeShader, { label: 'stack-compose', set: { scene, ss: samp, cm: { shadow: [.5, .5, 1, 1], k: [0, 0, 0, 0] } } });
    // The layout as last placed: the cards' (all but the trails) and the trails'
    const keys = (o) => { const { trails: tr, ...rest } = o; return [JSON.stringify(rest), JSON.stringify(tr)]; };
    const st = { view: [800, 600], size: [2, 2], shade: .45, key: keys(layout)[0], tkey: keys(layout)[1] };
    const S = {
      canvas,
      get ready() { return kinds.every((k) => !k.n || k.ready); },
      // Where the middle card's centre is, as a share of the view (x right, y down), as last drawn
      middle: null,
      // The least gap between cards that overlap (mm), as laid out
      get clear() { return lay.clear; },
      // { view: [w, h] (css px), layout: changes to STACK_LAYOUT, shade: the strip under each card's neighbour, how
      // much darker (0..1) }
      set(o) {
        if (o.view) st.view = o.view.slice();
        if ('shade' in o) st.shade = o.shade;
        if (o.layout) {
          const next = merge(o.layout), [key, tkey] = keys(next);
          if (key !== st.key) { st.key = key; layout = next; lay = stackLayout(next); place(); st.tkey = null; }
          if (tkey !== st.tkey) { st.tkey = tkey; layout = next; placeTrails(); }
        }
        return S;
      },
      resize(cssW, cssH, { maxDpr = 2, maxPx = 2.6e6 } = {}) {
        const k = Math.min(maxDpr, devicePixelRatio || 1, Math.sqrt(maxPx / Math.max(1, cssW * cssH)));
        const w = Math.max(2, Math.round(cssW * k)), h = Math.max(2, Math.round(cssH * k));
        if (w !== st.size[0] || h !== st.size[1]) { st.size = [w, h]; surf.resize([w, h]); scene.resize([w, h]); }
        return S;
      },
      draw() {
        if (!S.ready) return false;
        V.frame(gpu, render);
        return true;
      },
    };
    place();
    placeTrails();
    const ndc = (vp, q) => { const c = mat.apply(vp, [...q, 1]); return [c[0] / c[3], c[1] / c[3]]; };
    function render(fr) {
      const [vw, vh] = st.view, persp = layout.persp;
      // Depth only around the stack, so cards that touch keep apart in depth however far the camera is
      const near = Math.max(persp * .05, persp - lay.extent), far = persp + lay.extent;
      const vp0 = mat.mul(mat.perspective(2 * Math.atan(vh / 2 / persp), vw / vh, near, far), mat.translate(0, 0, -persp));
      // Fit: scale and shift the picture (as a longer or shorter lens would) so the stack fills the view
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const q of lay.bounds) {
        if (q[2] > persp * .9) continue;                                  // at or behind the camera: left to clip
        const [x, y] = ndc(vp0, q);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (!(x1 > x0 && y1 > y0)) { x0 = y0 = -1; x1 = y1 = 1; }
      const z = Math.min(2 * layout.fit / (x1 - x0), 2 * layout.fit / (y1 - y0)), [sx, sy] = layout.shift;
      const viewProj = mat.mul([z, 0, 0, 0, 0, z, 0, 0, 0, 0, 1, 0, 2 * sx - z * (x0 + x1) / 2, -2 * sy - z * (y0 + y1) / 2, 0, 1], vp0);
      const mid = ndc(viewProj, lay.middle);
      S.middle = [(mid[0] + 1) / 2, (1 - mid[1]) / 2];
      const m = { viewProj, eye: [0, 0, persp, 1], stack: [st.shade, 0, 0, 0] };
      const used = kinds.filter((k) => k.n);
      for (const k of used) {
        const pose = (mode, w) => params(k.material, {
          res: [st.size[0], st.size[1], MAP[0], MAP[1]], card: [layout.cardW, layout.cardW / 1.586, mode, w],
          pose: [0, 0, 0, persp], cam: [0, 0, look.soften, look.depth] });
        const lines = k.design === 'lines';
        k.D.front.set({ m, p: pose(lines ? 0 : 2, 0) });
        k.D.back.set({ m, p: pose(lines ? 1 : 3, 0) });
        k.D.edge.set({ m, p: pose(4, look.edgeRough) });
      }
      // The trails: widths in css px (as many target px as the view has per css px), from the middle card's depth
      const tr = layout.trails, lit = trails.count > 0;
      if (lit) {
        const dpx = st.size[0] / Math.max(1, vw), gap = Math.max(0, tr.gap), dash = Math.max(0, tr.dash);
        trailDraw.set({ t: { viewProj, view: [st.size[0], st.size[1], mat.apply(viewProj, [...lay.middle, 1])[3], persp * .02],
          look: [Math.max(0, tr.thickness) * dpx, Math.max(0, tr.glow), Math.max(0, tr.glowSize) * dpx, 6],
          dash: [dash, gap, Math.min(1, Math.max(0, tr.variety)), gap > 0 && dash + gap > .01 ? 1 : 0] } });
      }
      fr.pass({ target: scene, clear: [0, 0, 0, 0], clearDepth: 1 }, (ps) => {
        for (const k of used) { ps.draw(k.D.front); ps.draw(k.D.back); ps.draw(k.D.edge); }
        if (lit) ps.draw(trailDraw, { instances: trails.count });
      });
      fr.pass(surf, compose);
    }
    return S;
  }

  // Draw every face and 3D card that changed, in one GPU frame
  function flush() {
    const list = [...faces].filter((f) => f.state.dirty && f.state.ready && f.state.visible);
    const list3 = [...cards].filter((c) => c.state.dirty && c.state.ready[0] && c.state.ready[1] && c.state.visible);
    if (!list.length && !list3.length) return 0;
    V.frame(gpu, (fr) => {
      for (const f of list) { f.apply(); fr.pass(f.surf, f.fx); f.state.dirty = false; f.state.drawn = f.state.bound; }
      for (const c of list3) { c.render(fr); c.state.dirty = false; c.state.drawn = c.state.bound; }
    });
    return list.length + list3.length;
  }

  return {
    face, card3d, stack, flush,
    get look() { return look; },
    setLook(L) { look = L; faces.forEach((f) => { f.state.dirty = true; }); cards.forEach((c) => { c.state.dirty = true; }); later(); },
    preload(list) { list.forEach(([design, side, m]) => sources(design, side, m)); },
  };
}
