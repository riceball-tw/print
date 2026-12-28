// Every post gets its own spinning-ascii figure beside its title. A post can
// carry an authored figure related to its topic: drop a spinning-ascii figure
// JSON at src/ascii-figures/<slug>.json and it is used as-is, in every
// language. Posts without one get a figure generated deterministically from
// the slug: one of seven archetypes — planet, cactus, mushroom, rocket,
// bonsai, lighthouse, or snail — with seeded proportions and details (ring tilt, moons, arms,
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
  const archetype = Math.floor(rand() * 7);
  if (archetype === 0) return planetFigure(rand);
  if (archetype === 1) return cactusFigure(rand);
  if (archetype === 2) return mushroomFigure(rand);
  if (archetype === 3) return rocketFigure(rand);
  if (archetype === 4) return bonsaiFigure(rand);
  if (archetype === 5) return lighthouseFigure(rand);
  return snailFigure(rand);
}

function planetFigure(rand: () => number): string {
  const parts: Part[] = [];
  const R = 0.38 + rand() * 0.18;
  const cy = 0.62;
  const squash = 0.82 + rand() * 0.18;
  parts.push({ shape: "ball", at: [0, cy, 0], size: [r2(R), r2(R * squash), r2(R)], color: "#b8b8b8" });

  // Surface: bands, craters, a polar cap, or smooth — one seeded style.
  const surface = Math.floor(rand() * 4);
  if (surface === 0) {
    const bands = 1 + Math.floor(rand() * 3);
    for (let i = 0; i < bands; i++) {
      const lat = -0.55 + rand() * 1.1;
      const rr = R * Math.sqrt(Math.max(0.08, 1 - lat * lat));
      parts.push({ shape: "ring", at: [0, r2(cy + lat * R * squash), 0], size: [r2(rr + 0.012), r2(0.02 + rand() * 0.03)], color: "#8a8a8a" });
    }
  } else if (surface === 1) {
    const craters = 3 + Math.floor(rand() * 5);
    for (let i = 0; i < craters; i++) {
      const a = rand() * Math.PI * 2, b = (rand() - 0.5) * 1.7;
      const x = Math.cos(a) * Math.cos(b) * R, y = Math.sin(b) * R * squash, z = Math.sin(a) * Math.cos(b) * R;
      parts.push({ shape: "ball", at: [r2(x * 0.96), r2(cy + y * 0.96), r2(z * 0.96)], size: r2(0.045 + rand() * 0.075), color: "#d8d8d8" });
    }
  } else if (surface === 2) {
    parts.push({ shape: "ball", at: [0, r2(cy + R * squash * 0.82), 0], size: [r2(R * 0.52), r2(R * 0.3), r2(R * 0.52)], color: "#f0f0f0" });
    if (rand() < 0.6) {
      parts.push({ shape: "ball", at: [0, r2(cy - R * squash * 0.85), 0], size: [r2(R * 0.42), r2(R * 0.24), r2(R * 0.42)], color: "#e8e8e8" });
    }
  }

  // Ring system: saturn tilt, flat disc, steep halo, double, or none.
  const ringStyle = Math.floor(rand() * 5);
  let orad = R + 0.3;
  let tilt = 18;
  if (ringStyle < 4) {
    tilt = ringStyle === 1 ? 4 + rand() * 6 : ringStyle === 2 ? 48 + rand() * 24 : 12 + rand() * 22;
    const roll = -20 + rand() * 40;
    orad = R + (ringStyle === 1 ? 0.34 + rand() * 0.16 : 0.2 + rand() * 0.18);
    const thick = ringStyle === 1 ? 0.018 + rand() * 0.015 : 0.03 + rand() * 0.04;
    parts.push({ shape: "ring", at: [0, cy, 0], size: [r2(orad), r2(thick)], turn: [r2(tilt), 0, r2(roll)], color: "#e0e0e0" });
    if (ringStyle === 3) {
      parts.push({ shape: "ring", at: [0, cy, 0], size: [r2(orad + 0.12), 0.02], turn: [r2(tilt), 0, r2(roll)], color: "#c8c8c8" });
      orad += 0.12;
    }
  }

  // Companions: moons, a small ringed planet, or a comet.
  const companion = Math.floor(rand() * 3);
  if (companion === 0) {
    const moons = 1 + Math.floor(rand() * 3);
    for (let i = 0; i < moons; i++) {
      const a = rand() * Math.PI * 2;
      const mr = orad + 0.08 + rand() * 0.22;
      parts.push({ shape: "ball",
        at: [r2(Math.cos(a) * mr), r2(cy + Math.sin(a) * mr * Math.sin(tilt * Math.PI / 180) + (rand() - 0.5) * 0.2), r2(Math.sin(a) * mr)],
        size: r2(0.05 + rand() * 0.07), color: "#f0f0f0" });
    }
  } else if (companion === 1) {
    const a = rand() * Math.PI * 2;
    const mr = orad + 0.28;
    const mx = Math.cos(a) * mr, mz = Math.sin(a) * mr, my = cy + (rand() - 0.5) * 0.35;
    const mR = 0.13 + rand() * 0.07;
    parts.push({ shape: "ball", at: [r2(mx), r2(my), r2(mz)], size: r2(mR), color: "#c8c8c8" });
    parts.push({ shape: "ring", at: [r2(mx), r2(my), r2(mz)], size: [r2(mR + 0.09), 0.018], turn: [r2(15 + rand() * 25), 0, r2(-20 + rand() * 40)], color: "#e8e8e8" });
  } else {
    const a = rand() * Math.PI * 2;
    const mx = Math.cos(a) * (orad + 0.25), mz = Math.sin(a) * (orad + 0.25), my = cy + 0.3 + rand() * 0.25;
    parts.push({ shape: "ball", at: [r2(mx), r2(my), r2(mz)], size: 0.08, color: "#ffffff", glow: 0.95 });
    parts.push({ shape: "sparks", at: [r2(mx), r2(my + 0.05), r2(mz)], size: [0.16, 0.03, 0.55], count: 90, speed: -0.7, chars: "*+.", color: "#cccccc" });
  }
  return JSON.stringify({ name: "post planet", tilt: r2(8 + rand() * 14), front: false, air: rand() < 0.45 ? "stars" : "none", parts });
}

function cactusFigure(rand: () => number): string {
  const parts: Part[] = [];
  // Pot: classic trapezoid, tall cylinder, or wide bowl.
  const potStyle = Math.floor(rand() * 3);
  const potR = 0.32 + rand() * 0.12;
  let base = 0.4;
  if (potStyle === 0) {
    parts.push({ shape: "lathe", at: [0, 0.18, 0], smooth: true, color: "#9a9a9a",
      profile: [[0, -0.18], [potR * 0.78, -0.18], [potR, 0.14], [potR * 1.06, 0.18], [0, 0.18]].map(([a, b]) => [r2(a), r2(b)]) });
    parts.push({ shape: "cylinder", at: [0, 0.38, 0], size: [r2(potR * 1.08), 0.09], color: "#b5b5b5" });
  } else if (potStyle === 1) {
    base = 0.52;
    parts.push({ shape: "cylinder", at: [0, 0.26, 0], size: [r2(potR * 0.92), 0.52], color: "#9a9a9a" });
    parts.push({ shape: "ring", at: [0, 0.52, 0], size: [r2(potR * 0.95), 0.035], color: "#c8c8c8" });
  } else {
    base = 0.3;
    parts.push({ shape: "lathe", at: [0, 0.15, 0], smooth: true, color: "#9a9a9a",
      profile: [[0, -0.15], [potR * 0.55, -0.15], [potR * 1.25, 0.1], [potR * 1.3, 0.15], [0, 0.15]].map(([a, b]) => [r2(a), r2(b)]) });
  }

  const column = (x: number, z: number, rad: number, h: number) => {
    parts.push({ shape: "lathe", at: [r2(x), r2(base + h / 2), r2(z)], smooth: true, rough: 0.35, color: "#a8a8a8",
      profile: [[0, -h / 2], [rad * 0.92, -h / 2], [rad, -h * 0.1], [rad, h * 0.32], [rad * 0.72, h / 2 - 0.06], [0, h / 2]].map(([a, b]) => [r2(a), r2(b)]) });
    return base + h;
  };
  const flower = (x: number, topY: number, z: number) => {
    parts.push({ shape: "ball", at: [r2(x), r2(topY + 0.05), r2(z)], size: 0.07, color: "#ffffff", glow: 0.95 });
    const petals = 5 + Math.floor(rand() * 3);
    parts.push({ shape: "ball", at: [r2(x + 0.11), r2(topY + 0.02), r2(z)], size: [0.07, 0.045, 0.07], color: "#e0e0e0", repeat: { around: petals } });
  };

  // Form: single column with arms, barrel, or a cluster of columns.
  const form = Math.floor(rand() * 3);
  if (form === 0) {
    const rad = 0.22 + rand() * 0.11, h = 0.8 + rand() * 0.5;
    const topY = column(0, 0, rad, h);
    const arms = Math.floor(rand() * 3); // 0-2
    const sides: number[] = rand() < 0.5 ? [1, -1] : [-1, 1];
    for (let i = 0; i < arms; i++) {
      const side = sides[i];
      const ay = base + h * (0.28 + rand() * 0.36);
      const out = rad + 0.14 + rand() * 0.16;
      const up = 0.26 + rand() * 0.38;
      const ar = 0.09 + rand() * 0.05;
      parts.push({ shape: "tube", size: r2(ar), color: "#a8a8a8", rough: 0.35,
        path: [[r2(side * rad * 0.6), r2(ay), 0], [r2(side * out), r2(ay + 0.02), 0], [r2(side * out), r2(ay + up), 0]] });
      parts.push({ shape: "ball", at: [r2(side * out), r2(ay + up), 0], size: r2(ar), color: "#a8a8a8" });
      if (rand() < 0.45) flower(side * out, ay + up + ar, 0);
    }
    if (rand() < 0.7) flower(0, topY, 0);
  } else if (form === 1) {
    const rad = 0.34 + rand() * 0.12, h = 0.55 + rand() * 0.3;
    parts.push({ shape: "ball", at: [0, r2(base + h / 2), 0], size: [r2(rad), r2(h / 2 + 0.08), r2(rad)], rough: 0.4, color: "#a8a8a8" });
    const ribs = 6 + Math.floor(rand() * 5);
    parts.push({ shape: "ball", at: [r2(rad * 0.98), r2(base + h / 2), 0], size: [0.035, r2(h / 2), 0.035], color: "#c8c8c8", repeat: { around: ribs } });
    if (rand() < 0.8) flower(0, base + h + 0.06, 0);
  } else {
    const count = 2 + Math.floor(rand() * 2); // 2-3 columns
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.8;
      const d = i === 0 ? 0 : 0.2 + rand() * 0.1;
      const rad = 0.15 + rand() * 0.09;
      const h = (i === 0 ? 0.85 : 0.45) + rand() * 0.4;
      const topY = column(Math.cos(a) * d, Math.sin(a) * d, rad, h);
      if (rand() < 0.55) flower(Math.cos(a) * d, topY, Math.sin(a) * d);
    }
  }
  return JSON.stringify({ name: "post cactus", tilt: 12, front: true, air: "none", parts });
}

function mushroomFigure(rand: () => number): string {
  const parts: Part[] = [];
  const stemH = 0.45 + rand() * 0.4, stemR = 0.17 + rand() * 0.11;
  parts.push({ shape: "lathe", at: [0, r2(stemH / 2 + 0.05), 0], smooth: true, color: "#d8d8d8",
    profile: [[0, -stemH / 2], [stemR * 1.3, -stemH / 2], [stemR * 0.85, 0], [stemR, stemH / 2], [0, stemH / 2]].map(([a, b]) => [r2(a), r2(b)]) });
  if (rand() < 0.45) {
    parts.push({ shape: "ring", at: [0, r2(stemH * 0.72), 0], size: [r2(stemR + 0.09), 0.03], color: "#e8e8e8" });
  }
  // Cap: dome, flat disc, or cone.
  const capStyle = Math.floor(rand() * 3);
  const capR = 0.46 + rand() * 0.22, capY = stemH + 0.12;
  const capProfile =
    capStyle === 0
      ? [[0, -0.05], [capR * 0.92, -0.05], [capR, 0.06], [capR * 0.78, 0.3], [capR * 0.4, 0.44], [0, 0.48]]
      : capStyle === 1
        ? [[0, -0.04], [capR * 0.95, -0.04], [capR, 0.04], [capR * 0.7, 0.16], [capR * 0.3, 0.22], [0, 0.24]]
        : [[0, -0.05], [capR * 0.95, -0.05], [capR * 0.82, 0.14], [capR * 0.45, 0.42], [0, 0.62]];
  const capTop = capStyle === 0 ? 0.48 : capStyle === 1 ? 0.24 : 0.62;
  parts.push({ shape: "lathe", at: [0, r2(capY), 0], smooth: true, color: "#a0a0a0",
    profile: capProfile.map(([a, b]) => [r2(a), r2(b)]) });
  const spots = Math.floor(rand() * 8); // 0-7
  const glowSpots = rand() < 0.3;
  for (let i = 0; i < spots; i++) {
    const a = rand() * Math.PI * 2, d = rand() * capR * 0.74;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const y = capY + capTop - (d / capR) * (capTop - 0.08);
    parts.push({ shape: "ball", at: [r2(x), r2(y), r2(z)],
      size: [r2(0.05 + rand() * 0.06), 0.035, r2(0.05 + rand() * 0.06)],
      color: "#f0f0f0", ...(glowSpots ? { glow: 0.9 } : {}) });
  }
  // Babies and grass.
  const babies = Math.floor(rand() * 3); // 0-2
  for (let i = 0; i < babies; i++) {
    const a = rand() * Math.PI * 2, d = 0.42 + rand() * 0.2;
    const bx = Math.cos(a) * d, bz = Math.sin(a) * d;
    const bh = 0.16 + rand() * 0.16;
    parts.push({ shape: "cylinder", at: [r2(bx), r2(bh / 2), r2(bz)], size: [0.08, r2(bh)], color: "#d8d8d8" });
    parts.push({ shape: "ball", at: [r2(bx), r2(bh + 0.05), r2(bz)], size: [r2(0.15 + rand() * 0.08), 0.11, r2(0.15 + rand() * 0.08)], color: "#b0b0b0" });
  }
  if (rand() < 0.75) {
    const grass = 3 + Math.floor(rand() * 6);
    parts.push({ shape: "cone", at: [r2(0.38 + rand() * 0.14), 0.12, -0.1], size: [0.05, 0, r2(0.2 + rand() * 0.16)], turn: [0, 0, -12], color: "#c8c8c8", repeat: { around: grass } });
  }
  return JSON.stringify({ name: "post mushroom", tilt: 14, front: true, air: "none", parts });
}

function rocketFigure(rand: () => number): string {
  const parts: Part[] = [];
  const bodyR = 0.26 + rand() * 0.09, bodyH = 0.95 + rand() * 0.35, base = 0.42;
  const nose = Math.floor(rand() * 3); // pointed, rounded, flat cap
  parts.push({ shape: "lathe", at: [0, r2(base + bodyH / 2), 0], smooth: true, color: "#c8c8c8",
    profile: [[0, -bodyH / 2], [bodyR * 0.94, -bodyH / 2], [bodyR, -bodyH * 0.1], [bodyR, bodyH * 0.28],
      ...(nose === 0 ? [[bodyR * 0.55, bodyH * 0.44], [0, bodyH / 2 + 0.14]] as number[][]
        : nose === 1 ? [[bodyR * 0.8, bodyH * 0.42], [bodyR * 0.4, bodyH / 2], [0, bodyH / 2 + 0.03]] as number[][]
        : [[bodyR, bodyH / 2], [0, bodyH / 2]] as number[][]),
    ].map(([a, b]) => [r2(a), r2(b)]) });
  // window
  const winY = base + bodyH * (0.55 + rand() * 0.2);
  parts.push({ shape: "ring", at: [0, r2(winY), r2(bodyR * 0.92)], size: [0.13, 0.04], turn: [90, 0, 0], color: "#777777" });
  parts.push({ shape: "ball", at: [0, r2(winY), r2(bodyR * 0.95)], size: [0.11, 0.11, 0.05], material: "glass", color: "#dddddd" });
  if (rand() < 0.6) {
    parts.push({ shape: "ring", at: [0, r2(base + bodyH * 0.18), 0], size: [r2(bodyR + 0.015), 0.035], color: "#888888" });
  }
  // fins, or side boosters
  if (rand() < 0.65) {
    const fins = 3 + Math.floor(rand() * 2);
    parts.push({ shape: "plate", at: [r2(bodyR + 0.1), r2(base + 0.18), 0], size: 0.05, color: "#999999",
      points: [[-0.12, 0.26], [0.16, -0.2], [-0.12, -0.2]], repeat: { around: fins } });
  } else {
    for (const side of [1, -1]) {
      parts.push({ shape: "lathe", at: [r2(side * (bodyR + 0.14)), r2(base + 0.3), 0], smooth: true, color: "#aaaaaa",
        profile: [[0, -0.32], [0.11, -0.32], [0.12, 0.12], [0.06, 0.3], [0, 0.36]].map(([a, b]) => [r2(a), r2(b)]) });
    }
  }
  // exhaust: flame or sparks
  if (rand() < 0.55) {
    parts.push({ shape: "lathe", at: [0, r2(base - 0.2), 0], smooth: true, color: "#ffffff", glow: 1,
      profile: [[0, -0.3], [0.1, -0.1], [0.16, 0.08], [0.1, 0.2], [0, 0.22]].map(([a, b]) => [r2(a), r2(b)]) });
  } else {
    parts.push({ shape: "sparks", at: [0, r2(base - 0.05), 0], size: [0.05, 0.3, 0.55], count: 110, speed: -1, chars: "*+.", color: "#cccccc" });
  }
  return JSON.stringify({ name: "post rocket", tilt: 12, front: true, air: rand() < 0.4 ? "stars" : "none", parts });
}

function bonsaiFigure(rand: () => number): string {
  const parts: Part[] = [];
  const potR = 0.42 + rand() * 0.12;
  const potStyle = Math.floor(rand() * 3);
  if (potStyle === 0) {
    parts.push({ shape: "cylinder", at: [0, 0.13, 0], size: [r2(potR), 0.26], color: "#9a9a9a" });
    parts.push({ shape: "ring", at: [0, 0.27, 0], size: [r2(potR + 0.02), 0.03], color: "#c8c8c8" });
  } else if (potStyle === 1) {
    parts.push({ shape: "box", at: [0, 0.13, 0], size: [r2(potR * 2), 0.26, r2(potR * 1.4)], round: 0.04, color: "#9a9a9a" });
  } else {
    parts.push({ shape: "lathe", at: [0, 0.14, 0], smooth: true, color: "#9a9a9a",
      profile: [[0, -0.14], [potR * 0.6, -0.14], [potR * 1.15, 0.1], [potR * 1.2, 0.14], [0, 0.14]].map(([a, b]) => [r2(a), r2(b)]) });
  }
  // bent trunk: two or three segments, seeded lean
  const lean = (rand() - 0.5) * 0.5;
  const trunkTop = 0.78 + rand() * 0.3;
  parts.push({ shape: "tube", size: r2(0.09 + rand() * 0.04), color: "#888888", rough: 0.5,
    path: [[0, 0.24, 0], [r2(lean * 0.4), r2(trunkTop * 0.62), 0], [r2(lean), r2(trunkTop), 0]] });
  if (rand() < 0.6) {
    parts.push({ shape: "ball", at: [r2(-potR * 0.55), 0.32, 0.14], size: [0.14, 0.09, 0.12], rough: 0.6, color: "#b5b5b5" });
  }
  // foliage pads
  const pads = 3 + Math.floor(rand() * 3);
  for (let i = 0; i < pads; i++) {
    const t = pads === 1 ? 1 : i / (pads - 1);
    const px = lean * (0.4 + t * 0.6) + (rand() - 0.5) * 0.55;
    const py = trunkTop * (0.72 + t * 0.38) + (rand() - 0.5) * 0.12;
    const pz = (rand() - 0.5) * 0.4;
    const pr = 0.24 + rand() * 0.16;
    parts.push({ shape: "ball", at: [r2(px), r2(py), r2(pz)], size: [r2(pr), r2(pr * 0.45), r2(pr * 0.85)], rough: 0.55, color: "#a8a8a8" });
  }
  return JSON.stringify({ name: "post bonsai", tilt: 14, front: true, air: "none", parts });
}

function lighthouseFigure(rand: () => number): string {
  const parts: Part[] = [];
  // rock base
  const rocks = 2 + Math.floor(rand() * 3);
  for (let i = 0; i < rocks; i++) {
    const a = (i / rocks) * Math.PI * 2 + rand() * 0.7;
    parts.push({ shape: "ball", at: [r2(Math.cos(a) * 0.34), 0.1, r2(Math.sin(a) * 0.34)],
      size: [r2(0.2 + rand() * 0.12), 0.13, r2(0.2 + rand() * 0.1)], rough: 0.6, color: "#999999" });
  }
  // striped tapered tower
  const towerH = 0.95 + rand() * 0.35, stripes = 3 + Math.floor(rand() * 3);
  const baseR = 0.3 + rand() * 0.07, topR = baseR * (0.55 + rand() * 0.15);
  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes, t1 = (i + 1) / stripes;
    const r0 = baseR + (topR - baseR) * t0, r1 = baseR + (topR - baseR) * t1;
    parts.push({ shape: "cone", at: [0, r2(0.16 + towerH * (t0 + t1) / 2), 0],
      size: [r2(r0), r2(r1), r2(towerH / stripes + 0.01)], color: i % 2 ? "#e0e0e0" : "#8a8a8a" });
  }
  const topY = 0.16 + towerH;
  parts.push({ shape: "cylinder", at: [0, r2(topY + 0.04), 0], size: [r2(topR + 0.1), 0.08], color: "#777777" });
  parts.push({ shape: "cylinder", at: [0, r2(topY + 0.2), 0], size: [r2(topR * 0.78), 0.24], material: "glass", color: "#dddddd" });
  parts.push({ shape: "ball", at: [0, r2(topY + 0.2), 0], size: 0.11, color: "#ffffff", glow: 1.1, blink: rand() < 0.5 });
  parts.push({ shape: "cone", at: [0, r2(topY + 0.44), 0], size: [r2(topR + 0.08), 0.02, 0.26], color: "#666666" });
  // door + window
  parts.push({ shape: "box", at: [0, 0.34, r2(baseR * 0.92)], size: [0.14, 0.26, 0.05], round: 0.05, color: "#555555" });
  if (rand() < 0.7) {
    parts.push({ shape: "ball", at: [0, r2(0.16 + towerH * 0.62), r2((baseR + topR) / 2 * 0.95)], size: [0.06, 0.08, 0.04], color: "#ffffff", glow: 0.85 });
  }
  return JSON.stringify({ name: "post lighthouse", tilt: 12, front: true, air: rand() < 0.35 ? "stars" : "none", parts });
}

function snailFigure(rand: () => number): string {
  const parts: Part[] = [];
  const dir = rand() < 0.5 ? 1 : -1;
  // body
  parts.push({ shape: "ball", at: [0, 0.2, 0], size: [0.62, 0.2, 0.3], color: "#c8c8c8" });
  parts.push({ shape: "ball", at: [r2(dir * 0.58), 0.34, 0], size: [0.2, 0.24, 0.22], color: "#d8d8d8" });
  // eye stalks
  const stalkH = 0.3 + rand() * 0.22;
  for (const side of [1, -1]) {
    parts.push({ shape: "tube", size: 0.035, color: "#d8d8d8",
      path: [[r2(dir * 0.62), 0.48, r2(side * 0.09)], [r2(dir * 0.7), r2(0.48 + stalkH), r2(side * 0.14)]] });
    parts.push({ shape: "ball", at: [r2(dir * 0.71), r2(0.52 + stalkH), r2(side * 0.15)], size: 0.065, color: "#ffffff", glow: 0.9 });
  }
  // shell with spiral rings
  const shellR = 0.4 + rand() * 0.13;
  const shellX = -dir * 0.18, shellY = 0.62 + rand() * 0.12;
  parts.push({ shape: "ball", at: [r2(shellX), r2(shellY), 0], size: [r2(shellR), r2(shellR * 0.95), r2(shellR * 0.72)], rough: 0.3, color: "#a0a0a0" });
  const rings = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < rings; i++) {
    const rr = shellR * (0.72 - i * 0.24);
    parts.push({ shape: "ring", at: [r2(shellX), r2(shellY), r2(shellR * 0.66)], size: [r2(rr), 0.035], turn: [90, 0, 0], color: "#d8d8d8" });
    parts.push({ shape: "ring", at: [r2(shellX), r2(shellY), r2(-shellR * 0.66)], size: [r2(rr), 0.035], turn: [90, 0, 0], color: "#d8d8d8" });
  }
  parts.push({ shape: "ball", at: [r2(shellX), r2(shellY), r2(shellR * 0.7)], size: 0.09, color: "#e8e8e8" });
  if (rand() < 0.5) {
    parts.push({ shape: "ball", at: [r2(shellX + 0.1), r2(shellY + shellR + 0.04), 0], size: 0.06, color: "#ffffff", glow: 0.85 });
  }
  // ground tufts
  if (rand() < 0.65) {
    const grass = 3 + Math.floor(rand() * 5);
    parts.push({ shape: "cone", at: [0.55, 0.1, -0.16], size: [0.045, 0, r2(0.18 + rand() * 0.14)], turn: [0, 0, -10], color: "#c8c8c8", repeat: { around: grass } });
  }
  return JSON.stringify({ name: "post snail", tilt: 14, front: true, air: "none", parts });
}
