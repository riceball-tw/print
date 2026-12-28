// Every post gets its own spinning-ascii figure beside its title. A post can
// carry an authored figure related to its topic: drop a spinning-ascii figure
// JSON at src/ascii-figures/<slug>.json and it is used as-is, in every
// language. Posts without one get a figure generated deterministically from
// the slug: one of three archetypes — a ringed planet, a potted cactus, or a
// mushroom — with seeded proportions and details (ring tilt, moons, arms,
// flower, cap spots), so each post's figure is its own. The same slug always
// generates the same figure, in every language, and no two slugs share one
// in practice — the seeded parameters are continuous, so collisions would
// need every parameter to land identically.
//
// The figure is returned as the JSON string spinning-ascii accepts in its
// `figure` attribute. Parts are grey because the component paints the whole
// figure in the theme's ink color via --ascii-color; shading comes from the
// light, not the part colors.

type Part = Record<string, unknown>;

function hashSlug(slug: string): number {
  // FNV-1a: tiny, stable across builds and languages.
  let hash = 0x811c9dc5;
  for (let i = 0; i < slug.length; i++) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function rng(seed: number): () => number {
  // mulberry32
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

const authored = import.meta.glob<{ default: unknown }>("../ascii-figures/*.json", {
  eager: true,
});
const authoredBySlug = new Map(
  Object.entries(authored).map(([path, mod]) => [
    path.split("/").pop()!.replace(/\.json$/, ""),
    mod.default,
  ]),
);

export function asciiFigureForSlug(slug: string): string {
  const figure = authoredBySlug.get(slug);
  if (figure) return JSON.stringify(figure);
  return generatedFigureForSlug(slug);
}

function generatedFigureForSlug(slug: string): string {
  const rand = rng(hashSlug(slug));
  const archetype = Math.floor(rand() * 3);
  if (archetype === 0) return planetFigure(rand);
  if (archetype === 1) return cactusFigure(rand);
  return mushroomFigure(rand);
}

function planetFigure(rand: () => number): string {
  const parts: Part[] = [];
  const R = 0.42 + rand() * 0.13;
  const cy = 0.62;
  parts.push({ shape: "ball", at: [0, cy, 0], size: [r2(R), r2(R * (0.9 + rand() * 0.1)), r2(R)], color: "#b8b8b8" });
  // latitude bands
  const bands = Math.floor(rand() * 3);
  for (let i = 0; i < bands; i++) {
    const lat = -0.45 + rand() * 0.9; // fraction of R
    const rr = R * Math.sqrt(Math.max(0.1, 1 - lat * lat));
    parts.push({ shape: "ring", at: [0, r2(cy + lat * R), 0], size: [r2(rr + 0.012), 0.028], color: "#8a8a8a" });
  }
  // craters / surface bumps
  const craters = 2 + Math.floor(rand() * 4);
  for (let i = 0; i < craters; i++) {
    const a = rand() * Math.PI * 2, b = (rand() - 0.5) * 1.6;
    const x = Math.cos(a) * Math.cos(b) * R, y = Math.sin(b) * R, z = Math.sin(a) * Math.cos(b) * R;
    const s = 0.05 + rand() * 0.06;
    parts.push({ shape: "ball", at: [r2(x * 0.97), r2(cy + y * 0.97), r2(z * 0.97)], size: r2(s), color: "#d8d8d8" });
  }
  // main ring, sometimes double
  const tilt = 14 + rand() * 18, roll = -16 + rand() * 32;
  const orad = R + 0.26 + rand() * 0.14;
  parts.push({ shape: "ring", at: [0, cy, 0], size: [r2(orad), r2(0.035 + rand() * 0.03)], turn: [r2(tilt), 0, r2(roll)], color: "#e0e0e0" });
  if (rand() < 0.45) {
    parts.push({ shape: "ring", at: [0, cy, 0], size: [r2(orad + 0.11), 0.022], turn: [r2(tilt), 0, r2(roll)], color: "#c8c8c8" });
  }
  // moons
  const moons = 1 + Math.floor(rand() * 3);
  for (let i = 0; i < moons; i++) {
    const a = rand() * Math.PI * 2;
    const mr = orad + 0.05 + rand() * 0.18;
    parts.push({ shape: "ball",
      at: [r2(Math.cos(a) * mr), r2(cy + Math.sin(a) * mr * Math.sin(tilt * Math.PI / 180) + (rand() - 0.5) * 0.15), r2(Math.sin(a) * mr)],
      size: r2(0.055 + rand() * 0.06), color: "#f0f0f0" });
  }
  return JSON.stringify({ name: "post planet", tilt: r2(10 + rand() * 10), front: false, air: rand() < 0.4 ? "stars" : "none", parts });
}

function cactusFigure(rand: () => number): string {
  const parts: Part[] = [];
  const potR = 0.34 + rand() * 0.08;
  // pot
  parts.push({ shape: "lathe", at: [0, 0.18, 0], smooth: true, color: "#9a9a9a",
    profile: [[0, -0.18], [potR * 0.78, -0.18], [potR, 0.14], [potR * 1.06, 0.18], [0, 0.18]].map(([a, b]) => [r2(a), r2(b)]) });
  parts.push({ shape: "cylinder", at: [0, 0.38, 0], size: [r2(potR * 1.08), 0.09], color: "#b5b5b5" });
  // main column
  const rad = 0.24 + rand() * 0.1, h = 0.85 + rand() * 0.4, base = 0.4;
  parts.push({ shape: "lathe", at: [0, r2(base + h / 2), 0], smooth: true, rough: 0.35, color: "#a8a8a8",
    profile: [[0, -h / 2], [rad * 0.92, -h / 2], [rad, -h * 0.1], [rad, h * 0.32], [rad * 0.72, h / 2 - 0.06], [0, h / 2]].map(([a, b]) => [r2(a), r2(b)]) });
  // arms
  const arms = 1 + Math.floor(rand() * 2);
  const sides: number[] = rand() < 0.5 ? [1, -1] : [-1, 1];
  for (let i = 0; i < arms; i++) {
    const side = sides[i];
    const ay = base + h * (0.32 + rand() * 0.3);
    const out = rad + 0.16 + rand() * 0.12;
    const up = 0.3 + rand() * 0.3;
    const ar = 0.1 + rand() * 0.045;
    parts.push({ shape: "tube", size: r2(ar), color: "#a8a8a8", rough: 0.35,
      path: [[r2(side * rad * 0.6), r2(ay), 0], [r2(side * out), r2(ay + 0.02), 0], [r2(side * out), r2(ay + up), 0]] });
    parts.push({ shape: "ball", at: [r2(side * out), r2(ay + up), 0], size: r2(ar), color: "#a8a8a8" });
    if (rand() < 0.5) {
      parts.push({ shape: "ball", at: [r2(side * out), r2(ay + up + ar + 0.03), 0], size: 0.055, color: "#f0f0f0", glow: 0.85 });
    }
  }
  // flower on top
  if (rand() < 0.75) {
    const topY = base + h;
    parts.push({ shape: "ball", at: [0, r2(topY + 0.05), 0], size: 0.07, color: "#ffffff", glow: 0.95 });
    const petals = 5 + Math.floor(rand() * 3);
    parts.push({ shape: "ball", at: [0.11, r2(topY + 0.02), 0], size: [0.07, 0.045, 0.07], color: "#e0e0e0", repeat: { around: petals } });
  }
  return JSON.stringify({ name: "post cactus", tilt: 12, front: true, air: "none", parts });
}

function mushroomFigure(rand: () => number): string {
  const parts: Part[] = [];
  const stemH = 0.55 + rand() * 0.25, stemR = 0.2 + rand() * 0.08;
  parts.push({ shape: "lathe", at: [0, r2(stemH / 2 + 0.05), 0], smooth: true, color: "#d8d8d8",
    profile: [[0, -stemH / 2], [stemR * 1.25, -stemH / 2], [stemR * 0.85, 0], [stemR, stemH / 2], [0, stemH / 2]].map(([a, b]) => [r2(a), r2(b)]) });
  const capR = 0.5 + rand() * 0.16, capY = stemH + 0.12;
  parts.push({ shape: "lathe", at: [0, r2(capY), 0], smooth: true, color: "#a0a0a0",
    profile: [[0, -0.05], [capR * 0.92, -0.05], [capR, 0.06], [capR * 0.78, 0.3], [capR * 0.4, 0.44], [0, 0.48]].map(([a, b]) => [r2(a), r2(b)]) });
  const spots = 3 + Math.floor(rand() * 4);
  for (let i = 0; i < spots; i++) {
    const a = rand() * Math.PI * 2, d = rand() * capR * 0.72;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const y = capY + 0.48 - (d / capR) * 0.34;
    parts.push({ shape: "ball", at: [r2(x), r2(y), r2(z)], size: [r2(0.06 + rand() * 0.05), 0.035, r2(0.06 + rand() * 0.05)], color: "#f0f0f0" });
  }
  // baby mushroom + grass
  if (rand() < 0.7) {
    const bx = 0.45 + rand() * 0.15;
    parts.push({ shape: "cylinder", at: [r2(bx), 0.14, 0.18], size: [0.09, 0.24], color: "#d8d8d8" });
    parts.push({ shape: "ball", at: [r2(bx), 0.3, 0.18], size: [0.2, 0.13, 0.2], color: "#b0b0b0" });
  }
  const grass = 4 + Math.floor(rand() * 4);
  parts.push({ shape: "cone", at: [0.42, 0.12, -0.1], size: [0.05, 0, 0.26], turn: [0, 0, -12], color: "#c8c8c8", repeat: { around: grass } });
  return JSON.stringify({ name: "post mushroom", tilt: 14, front: true, air: "none", parts });
}
