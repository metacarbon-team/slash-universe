// A fixed clock and seeded ids, so every replay of a prototype renders the same: the same dates,
// the same "3 days ago", the same ids. The frame sets the start time and seed before the kit loads
// (globalThis.__PROTOTYPE__); the kit installs both as soon as it is imported, before any screen's
// module runs. Time then moves on from the start as it really passes, so timers still work.

type KitConfig = { clock?: string; seed?: number };

const config: KitConfig = (globalThis as { __PROTOTYPE__?: KitConfig }).__PROTOTYPE__ ?? {};

/** When every prototype starts, unless the frame says otherwise. */
export const DEFAULT_CLOCK = "2026-03-12T09:30:00.000Z";
const DEFAULT_SEED = 865;

const RealDate = Date;
const startsAt = RealDate.parse(config.clock ?? DEFAULT_CLOCK);
const startedAt = performance.now();
const clockNow = () => Math.round(startsAt + (performance.now() - startedAt));

class FixedDate extends RealDate {
  constructor(...args: unknown[]) {
    if (args.length === 0) super(clockNow());
    else super(...(args as [string | number | Date]));
  }
  static now() {
    return clockNow();
  }
}

// mulberry32: small, fast and the same everywhere.
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seeded(config.seed ?? DEFAULT_SEED);

function uuid() {
  const hex = Array.from({ length: 32 }, () => Math.floor(random() * 16).toString(16));
  hex[12] = "4";
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  const s = hex.join("");
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}` as `${string}-${string}-${string}-${string}-${string}`;
}

let installed = false;

/** Puts the fixed clock and seeded randomness in place of the page's. Runs once, on import. */
export function installDeterminism() {
  if (installed) return;
  installed = true;
  globalThis.Date = FixedDate as DateConstructor;
  Math.random = random;
  try {
    Object.defineProperty(globalThis.crypto, "randomUUID", { value: uuid, configurable: true });
  } catch {
    // Some browsers won't let it change; ids from id() are still seeded.
  }
}

/** Now, on the prototype's clock. */
export function now(): Date {
  return new FixedDate();
}

/** Today's date on the prototype's clock, as 2026-03-12. */
export function today(): string {
  return new RealDate(clockNow()).toISOString().slice(0, 10);
}

/** The day every replay starts on, as 2026-03-12. */
export const TODAY = new RealDate(startsAt).toISOString().slice(0, 10);

/** The start of the prototype's clock, as an ISO string. */
export const STARTS_AT = new RealDate(startsAt).toISOString();

const counters = new Map<string, number>();

/** A seeded id, the same on every replay: id("txn") is txn_1, then txn_2. */
export function id(prefix = "id"): string {
  const n = (counters.get(prefix) ?? 0) + 1;
  counters.set(prefix, n);
  return `${prefix}_${n}`;
}

/** A seeded random number in [0, 1), the same on every replay. */
export function randomNumber(): number {
  return random();
}
