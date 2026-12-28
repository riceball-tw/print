// Every post gets its own spinning-ascii figure beside its title. A post can
// carry an authored figure related to its topic: drop a spinning-ascii figure
// JSON at src/ascii-figures/<slug>.json and it is used as-is, in every
// language. Posts without one get a cactus generated deterministically from
// the slug. One archetype, many variants: form (saguaro, barrel, cluster,
// prickly pear, bunny ears, branching), pot, arms, flowers, fruit, spines,
// and companions are all seeded, so each post's cactus is its own. The same slug always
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
  return cactusFigure(rng(hashSlug(slug)));
}

function cactusFigure(rand: () => number): string {
  const parts: Part[] = [];

  // ---- Pot (or none): trapezoid, tall cylinder, bowl, square, hanging, ground.
  const potStyle = Math.floor(rand() * 6);
  const potR = 0.32 + rand() * 0.13;
  let base = 0.4;
  if (potStyle === 0) {
    parts.push({ shape: "lathe", at: [0, 0.18, 0], smooth: true, color: "#9a9a9a",
      profile: [[0, -0.18], [potR * 0.78, -0.18], [potR, 0.14], [potR * 1.06, 0.18], [0, 0.18]].map(([a, b]) => [r2(a), r2(b)]) });
    parts.push({ shape: "cylinder", at: [0, 0.38, 0], size: [r2(potR * 1.08), 0.09], color: "#b5b5b5" });
  } else if (potStyle === 1) {
    base = 0.52;
    parts.push({ shape: "cylinder", at: [0, 0.26, 0], size: [r2(potR * 0.92), 0.52], color: "#9a9a9a" });
    parts.push({ shape: "ring", at: [0, 0.52, 0], size: [r2(potR * 0.95), 0.035], color: "#c8c8c8" });
  } else if (potStyle === 2) {
    base = 0.3;
    parts.push({ shape: "lathe", at: [0, 0.15, 0], smooth: true, color: "#9a9a9a",
      profile: [[0, -0.15], [potR * 0.55, -0.15], [potR * 1.25, 0.1], [potR * 1.3, 0.15], [0, 0.15]].map(([a, b]) => [r2(a), r2(b)]) });
  } else if (potStyle === 3) {
    base = 0.36;
    parts.push({ shape: "box", at: [0, 0.18, 0], size: [r2(potR * 1.9), 0.36, r2(potR * 1.9)], round: 0.04, turn: [0, Math.floor(rand() * 4) * 15, 0], color: "#9a9a9a" });
    parts.push({ shape: "box", at: [0, 0.38, 0], size: [r2(potR * 2.02), 0.07, r2(potR * 2.02)], round: 0.03, color: "#b5b5b5" });
  } else if (potStyle === 4) {
    // hanging pot: bowl raised on strings
    base = 0.62;
    parts.push({ shape: "lathe", at: [0, 0.47, 0], smooth: true, color: "#9a9a9a",
      profile: [[0, -0.15], [potR * 0.55, -0.15], [potR * 1.15, 0.1], [potR * 1.2, 0.15], [0, 0.15]].map(([a, b]) => [r2(a), r2(b)]) });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      parts.push({ shape: "tube", size: 0.018, color: "#cccccc",
        path: [[r2(Math.cos(a) * potR * 1.1), 0.6, r2(Math.sin(a) * potR * 1.1)], [0, 1.85, 0]] });
    }
    parts.push({ shape: "ring", at: [0, 1.88, 0], size: [0.07, 0.025], turn: [90, 0, 0], color: "#bbbbbb" });
  } else {
    // no pot: ground mound with rocks
    base = 0.14;
    parts.push({ shape: "ball", at: [0, 0.02, 0], size: [0.62, 0.16, 0.55], rough: 0.6, color: "#b0b0b0" });
    const rocks = 2 + Math.floor(rand() * 3);
    for (let i = 0; i < rocks; i++) {
      const a = rand() * Math.PI * 2;
      parts.push({ shape: "ball", at: [r2(Math.cos(a) * 0.48), 0.09, r2(Math.sin(a) * 0.42)],
        size: [r2(0.1 + rand() * 0.09), 0.08, r2(0.1 + rand() * 0.08)], rough: 0.6, color: "#999999" });
    }
  }
  // pot decoration: stripe band or dot row
  if (potStyle < 4 && rand() < 0.45) {
    if (rand() < 0.5) {
      parts.push({ shape: "ring", at: [0, r2(base * 0.55), 0], size: [r2(potR * 1.02), 0.028], color: "#d8d8d8" });
    } else {
      const dots = 6 + Math.floor(rand() * 5);
      parts.push({ shape: "ball", at: [r2(potR * 1.0), r2(base * 0.55), 0], size: 0.04, color: "#e8e8e8", repeat: { around: dots } });
    }
  }
  if (potStyle < 4 && rand() < 0.3) {
    parts.push({ shape: "cylinder", at: [0, 0.03, 0], size: [r2(potR * 1.22), 0.06], color: "#b5b5b5" }); // saucer
  }

  // ---- Helpers
  const flower = (x: number, topY: number, z: number, scale = 1) => {
    const style = Math.floor(rand() * 3);
    if (style === 0) {
      parts.push({ shape: "ball", at: [r2(x), r2(topY + 0.05 * scale), r2(z)], size: r2(0.07 * scale), color: "#ffffff", glow: 0.95 });
      const petals = 5 + Math.floor(rand() * 4);
      parts.push({ shape: "ball", at: [r2(x + 0.11 * scale), r2(topY + 0.02 * scale), r2(z)], size: [r2(0.07 * scale), r2(0.045 * scale), r2(0.07 * scale)], color: "#e0e0e0", repeat: { around: petals } });
    } else if (style === 1) {
      parts.push({ shape: "cone", at: [r2(x), r2(topY + 0.09 * scale), r2(z)], size: [r2(0.09 * scale), r2(0.03 * scale), r2(0.2 * scale)], color: "#f0f0f0", glow: 0.85 });
    } else {
      const buds = 2 + Math.floor(rand() * 3);
      for (let i = 0; i < buds; i++) {
        const a = (i / buds) * Math.PI * 2 + rand();
        parts.push({ shape: "ball", at: [r2(x + Math.cos(a) * 0.1 * scale), r2(topY + 0.05 * scale), r2(z + Math.sin(a) * 0.1 * scale)], size: r2(0.05 * scale), color: "#ffffff", glow: 0.9 });
      }
    }
  };
  const column = (x: number, z: number, rad: number, h: number, lean = 0) => {
    parts.push({ shape: "lathe", at: [r2(x), r2(base + h / 2), r2(z)], smooth: true, rough: 0.35, color: "#a8a8a8",
      turn: [0, 0, r2(lean)],
      profile: [[0, -h / 2], [rad * 0.92, -h / 2], [rad, -h * 0.1], [rad, h * 0.32], [rad * 0.72, h / 2 - 0.06], [0, h / 2]].map(([a, b]) => [r2(a), r2(b)]) });
    return base + h;
  };
  const spines = (x: number, z: number, rad: number, h: number) => {
    const rows = 3 + Math.floor(rand() * 3);
    for (let i = 0; i < rows; i++) {
      const y = base + h * (0.2 + (i / rows) * 0.65);
      const count = 5 + Math.floor(rand() * 4);
      parts.push({ shape: "cone", at: [r2(x + rad + 0.02), r2(y), r2(z)], size: [0.022, 0, 0.07], turn: [0, 0, -90], color: "#e8e8e8", repeat: { around: count } });
    }
  };
  const fruit = (x: number, y: number, z: number, rad: number) => {
    const count = 2 + Math.floor(rand() * 4);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      parts.push({ shape: "ball", at: [r2(x + Math.cos(a) * rad), r2(y - rand() * 0.25), r2(z + Math.sin(a) * rad)], size: r2(0.045 + rand() * 0.03), color: "#f0f0f0", glow: 0.8 });
    }
  };

  // ---- Form: saguaro, barrel, cluster, prickly pear, bunny ears, branching.
  const form = Math.floor(rand() * 6);
  if (form === 0) {
    const rad = 0.2 + rand() * 0.13, h = 0.75 + rand() * 0.6;
    const lean = rand() < 0.25 ? (rand() - 0.5) * 14 : 0;
    const topY = column(0, 0, rad, h, lean);
    const arms = Math.floor(rand() * 4); // 0-3
    const sides: number[] = rand() < 0.5 ? [1, -1, 1] : [-1, 1, -1];
    for (let i = 0; i < arms; i++) {
      const side = sides[i];
      const ay = base + h * (0.25 + rand() * 0.42);
      const out = rad + 0.13 + rand() * 0.18;
      const up = 0.24 + rand() * 0.45;
      const ar = 0.085 + rand() * 0.055;
      const az = (rand() - 0.5) * 0.16;
      parts.push({ shape: "tube", size: r2(ar), color: "#a8a8a8", rough: 0.35,
        path: [[r2(side * rad * 0.6), r2(ay), r2(az)], [r2(side * out), r2(ay + 0.02), r2(az)], [r2(side * out), r2(ay + up), r2(az)]] });
      parts.push({ shape: "ball", at: [r2(side * out), r2(ay + up), r2(az)], size: r2(ar), color: "#a8a8a8" });
      if (rand() < 0.4) flower(side * out, ay + up + ar, az, 0.85);
      if (rand() < 0.3) fruit(side * out, ay + up, az, ar);
    }
    if (rand() < 0.65) flower(lean * -0.01, topY, 0);
    if (rand() < 0.4) spines(0, 0, rad, h);
    if (rand() < 0.3) fruit(0, topY - 0.1, 0, rad);
  } else if (form === 1) {
    const rad = 0.32 + rand() * 0.15, h = 0.5 + rand() * 0.38;
    parts.push({ shape: "ball", at: [0, r2(base + h / 2), 0], size: [r2(rad), r2(h / 2 + 0.09), r2(rad)], rough: 0.4, color: "#a8a8a8" });
    const ribs = 6 + Math.floor(rand() * 7);
    parts.push({ shape: "ball", at: [r2(rad * 0.98), r2(base + h / 2), 0], size: [0.035, r2(h / 2), 0.035], color: "#c8c8c8", repeat: { around: ribs } });
    if (rand() < 0.5) {
      const pups = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < pups; i++) {
        const a = rand() * Math.PI * 2;
        parts.push({ shape: "ball", at: [r2(Math.cos(a) * (rad + 0.08)), r2(base + 0.13), r2(Math.sin(a) * (rad + 0.08))], size: r2(0.11 + rand() * 0.06), rough: 0.4, color: "#b0b0b0" });
      }
    }
    if (rand() < 0.8) flower(0, base + h + 0.07, 0, 1.1);
    if (rand() < 0.35) spines(0, 0, rad, h);
  } else if (form === 2) {
    const count = 2 + Math.floor(rand() * 3); // 2-4 columns
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.9;
      const d = i === 0 ? 0 : 0.18 + rand() * 0.14;
      const rad = 0.13 + rand() * 0.1;
      const h = (i === 0 ? 0.8 : 0.4) + rand() * 0.45;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      const topY = column(x, z, rad, h, rand() < 0.3 ? (rand() - 0.5) * 12 : 0);
      if (rand() < 0.55) flower(x, topY, z, 0.9);
      if (rand() < 0.3) fruit(x, topY - 0.08, z, rad);
    }
  } else if (form === 3 || form === 4) {
    // prickly pear pads / bunny ears: flattened oval pads stacked and branching
    const pad = (x: number, y: number, z: number, w: number, h: number, turnZ: number, turnY: number) => {
      parts.push({ shape: "ball", at: [r2(x), r2(y), r2(z)], size: [r2(w), r2(h), 0.07], turn: [0, r2(turnY), r2(turnZ)], rough: 0.3, color: "#a8a8a8" });
      const dots = 4 + Math.floor(rand() * 5);
      for (let i = 0; i < dots; i++) {
        parts.push({ shape: "ball", at: [r2(x + (rand() - 0.5) * w * 1.3), r2(y + (rand() - 0.5) * h * 1.3), r2(z + 0.07)], size: 0.028, color: "#e8e8e8" });
      }
      return y + h;
    };
    if (form === 4) {
      // bunny ears: one base pad, two ears
      const w = 0.2 + rand() * 0.07, h = 0.34 + rand() * 0.14;
      const topY = pad(0, base + h, 0, w, h, (rand() - 0.5) * 8, (rand() - 0.5) * 30);
      pad(-w * 0.75, topY + h * 0.72, 0, w * 0.8, h * 0.82, -16 - rand() * 14, (rand() - 0.5) * 40);
      pad(w * 0.75, topY + h * 0.78, 0, w * 0.8, h * 0.88, 16 + rand() * 14, (rand() - 0.5) * 40);
      if (rand() < 0.55) flower(0, topY + h * 1.5, 0, 0.85);
    } else {
      let x = 0, y = base;
      const pads = 3 + Math.floor(rand() * 4);
      for (let i = 0; i < pads; i++) {
        const w = 0.17 + rand() * 0.1, h = 0.26 + rand() * 0.16;
        y = pad(x, y + h * 0.82, (rand() - 0.5) * 0.12, w, h, (rand() - 0.5) * 36, (rand() - 0.5) * 55);
        x += (rand() - 0.5) * 0.3;
        if (rand() < 0.4) {
          pad(x + (rand() < 0.5 ? -1 : 1) * (w + 0.08), y - h * 0.3, 0, w * 0.75, h * 0.75, (rand() - 0.5) * 50, (rand() - 0.5) * 55);
        }
        if (rand() < 0.3) fruit(x, y, 0.08, w * 0.7);
      }
      if (rand() < 0.5) flower(x, y + 0.05, 0, 0.85);
    }
  } else {
    // branching tree cactus: trunk splitting into upturned branches
    const trunkH = 0.45 + rand() * 0.25;
    column(0, 0, 0.17 + rand() * 0.05, trunkH);
    const branches = 2 + Math.floor(rand() * 3);
    for (let i = 0; i < branches; i++) {
      const a = (i / branches) * Math.PI * 2 + rand() * 0.8;
      const out = 0.24 + rand() * 0.2;
      const up = 0.45 + rand() * 0.4;
      const br = 0.1 + rand() * 0.045;
      const bx = Math.cos(a) * out, bz = Math.sin(a) * out;
      parts.push({ shape: "tube", size: r2(br), color: "#a8a8a8", rough: 0.35,
        path: [[0, r2(base + trunkH * 0.8), 0], [r2(bx * 0.7), r2(base + trunkH + 0.08), r2(bz * 0.7)], [r2(bx), r2(base + trunkH + up), r2(bz)]] });
      parts.push({ shape: "ball", at: [r2(bx), r2(base + trunkH + up), r2(bz)], size: r2(br), color: "#a8a8a8" });
      if (rand() < 0.45) flower(bx, base + trunkH + up + br, bz, 0.85);
      if (rand() < 0.3) fruit(bx, base + trunkH + up, bz, br);
    }
  }

  // ---- Companions: bird, butterfly, grass tufts, or none.
  const companion = Math.floor(rand() * 4);
  if (companion === 0) {
    const bx = 0.42 + rand() * 0.2, by = base + 0.75 + rand() * 0.4;
    parts.push({ shape: "ball", at: [r2(bx), r2(by), 0.1], size: [0.13, 0.1, 0.1], color: "#d8d8d8" });
    parts.push({ shape: "ball", at: [r2(bx + 0.11), r2(by + 0.09), 0.1], size: 0.075, color: "#e8e8e8" });
    parts.push({ shape: "cone", at: [r2(bx + 0.22), r2(by + 0.09), 0.1], size: [0.035, 0, 0.1], turn: [0, 0, -90], color: "#999999" });
    parts.push({ shape: "plate", at: [r2(bx - 0.14), r2(by + 0.05), 0.1], size: 0.03, color: "#b5b5b5",
      points: [[0, 0], [-0.18, 0.12], [-0.2, -0.02], [-0.04, -0.06]] });
  } else if (companion === 1) {
    const bx = -0.45 - rand() * 0.15, by = base + 0.85 + rand() * 0.35;
    for (const side of [1, -1]) {
      parts.push({ shape: "plate", at: [r2(bx), r2(by), 0.12], size: 0.025, color: "#e0e0e0",
        points: [[0, 0], [side * 0.2, 0.14], [side * 0.24, 0.02], [side * 0.1, -0.1]] });
    }
    parts.push({ shape: "tube", size: 0.03, color: "#888888", path: [[r2(bx), r2(by - 0.1), 0.12], [r2(bx), r2(by + 0.1), 0.12]] });
  } else if (companion === 2) {
    const grass = 3 + Math.floor(rand() * 6);
    parts.push({ shape: "cone", at: [r2(potR + 0.14), 0.11, -0.12], size: [0.045, 0, r2(0.18 + rand() * 0.16)], turn: [0, 0, -10], color: "#c8c8c8", repeat: { around: grass } });
  }

  return JSON.stringify({ name: "post cactus", tilt: r2(10 + rand() * 8), front: true, air: "none", parts });
}
