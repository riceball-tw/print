// Every post gets its own spinning-ascii figure beside its title. A post can
// carry an authored figure related to its topic: drop a spinning-ascii figure
// JSON at src/ascii-figures/<slug>.json and it is used as-is, in every
// language. Posts without one get a figure generated deterministically from
// the slug: a small stacked "totem" of chunky parts
// (lathe/ball/box/cylinder/cone segments, ring accents, a topper, sometimes
// an orbit ring with moons or a circle of orbs). The same slug always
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
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
  const parts: Part[] = [];
  let y = 0;

  const segments = 2 + Math.floor(rand() * 3); // 2-4 chunky segments
  for (let i = 0; i < segments; i++) {
    const h = 0.32 + rand() * 0.26;
    const rad = 0.28 + rand() * 0.24;
    const shape = pick(["lathe", "ball", "box", "cylinder", "cone"] as const);
    const cy = r2(y + h / 2);
    if (shape === "lathe") {
      const waist = rad * (0.55 + rand() * 0.3);
      parts.push({
        shape,
        at: [0, cy, 0],
        smooth: true,
        color: "#9a9a9a",
        profile: [
          [0, -h / 2],
          [rad, -h / 2],
          [waist, 0],
          [rad * (0.8 + rand() * 0.3), h / 2],
          [0, h / 2],
        ].map(([a, b]) => [r2(a), r2(b)]),
      });
    } else if (shape === "ball") {
      parts.push({ shape, at: [0, cy, 0], size: [r2(rad), r2(h / 2), r2(rad)], color: "#b5b5b5" });
    } else if (shape === "box") {
      parts.push({
        shape,
        at: [0, cy, 0],
        size: [r2(rad * 1.7), r2(h), r2(rad * 1.7)],
        round: 0.06,
        turn: [0, Math.floor(rand() * 4) * 15, 0],
        color: "#8a8a8a",
      });
    } else if (shape === "cylinder") {
      parts.push({ shape, at: [0, cy, 0], size: [r2(rad), r2(h)], color: "#a8a8a8" });
    } else {
      parts.push({
        shape,
        at: [0, cy, 0],
        size: [r2(rad), r2(rad * rand() * 0.7), r2(h)],
        color: "#c2c2c2",
      });
    }
    y += h;
    if (i < segments - 1 && rand() < 0.55) {
      parts.push({ shape: "ring", at: [0, r2(y), 0], size: [r2(rad + 0.07), 0.035], color: "#d8d8d8" });
      y += 0.05;
    }
  }

  const top = pick(["ball", "cone", "ring", "antenna", "none"] as const);
  if (top === "ball") {
    parts.push({ shape: "ball", at: [0, r2(y + 0.13), 0], size: 0.14, color: "#e8e8e8" });
  } else if (top === "cone") {
    parts.push({ shape: "cone", at: [0, r2(y + 0.16), 0], size: [0.2, 0, 0.34], color: "#e8e8e8" });
  } else if (top === "ring") {
    parts.push({
      shape: "ring",
      at: [0, r2(y + 0.18), 0],
      size: [0.17, 0.04],
      turn: [70, 0, 0],
      color: "#e8e8e8",
    });
  } else if (top === "antenna") {
    parts.push({
      shape: "tube",
      path: [
        [0, r2(y), 0],
        [0.08, r2(y + 0.3), 0],
      ],
      size: 0.03,
      color: "#d8d8d8",
    });
    parts.push({ shape: "ball", at: [0.09, r2(y + 0.34), 0], size: 0.08, color: "#f0f0f0", glow: 0.9 });
  }

  if (rand() < 0.75) {
    const tilt = 12 + rand() * 22;
    const roll = -18 + rand() * 36;
    const oy = y * (0.35 + rand() * 0.35);
    const orad = 0.55 + rand() * 0.16;
    parts.push({
      shape: "ring",
      at: [0, r2(oy), 0],
      size: [r2(orad), 0.022],
      turn: [r2(tilt), 0, r2(roll)],
      color: "#cfcfcf",
    });
    const moons = 1 + Math.floor(rand() * 3);
    for (let i = 0; i < moons; i++) {
      const a = rand() * Math.PI * 2;
      parts.push({
        shape: "ball",
        at: [
          r2(Math.cos(a) * orad),
          r2(oy + Math.sin(a) * orad * Math.sin((tilt * Math.PI) / 180)),
          r2(Math.sin(a) * orad),
        ],
        size: r2(0.07 + rand() * 0.05),
        color: "#f0f0f0",
      });
    }
  }

  if (rand() < 0.5) {
    const count = 3 + Math.floor(rand() * 4);
    parts.push({
      shape: "ball",
      at: [r2(0.52 + rand() * 0.12), r2(y * (0.3 + rand() * 0.4)), 0],
      size: r2(0.06 + rand() * 0.05),
      color: "#e0e0e0",
      repeat: { around: count },
    });
  }

  return JSON.stringify({ name: "post totem", tilt: 14, front: false, air: "none", parts });
}
