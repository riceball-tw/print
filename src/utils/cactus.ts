// Grows a cactus from a stream of random numbers, as a spinning-ascii figure.
//
// Every cactus is a species, in a planter, sometimes in bloom, sometimes with
// one small story around it (a hat, a rain cloud, a moon). Those four traits
// are drawn first; proportions are drawn after them, so two cacti with the
// same traits still differ.
//
// What makes a figure read at this size (56 to 80 characters wide, one ink):
// - Brightness is the only colour there is. It becomes character density, so
//   parts that touch must sit far apart in tone. Hence only a few tones, far apart.
// - Anything under about 0.07 units disappears. Details are drawn oversized.
// - The frame is 5:4 but figures are fitted by height, so room beside the
//   plant is free while room above it shrinks everything.

import type { Color, Figure, Part, Vec2, Vec3 } from "spinning-ascii";

export const SPECIES = [
  "saguaro",
  "barrel",
  "spiral",
  "totem",
  "prickly pear",
  "moon cactus",
  "candelabra",
  "pincushion",
  "crest",
  "trailing",
] as const;
export const PLANTERS = [
  "terracotta",
  "zigzag",
  "checker",
  "fluted",
  "stand",
  "teacup",
  "tray",
  "tin",
  "sleeper",
  "terminal",
  "island",
] as const;
export const SCENES = [
  "none",
  "moon",
  "sun",
  "hoop",
  "orbit",
  "balloon",
  "bird",
  "rain",
  "ufo",
  "hat",
  "party",
  "shades",
  "headphones",
  "scarf",
] as const;

export type Species = (typeof SPECIES)[number];
export type Planter = (typeof PLANTERS)[number];
export type Scene = (typeof SCENES)[number];
export interface Traits {
  species: Species;
  planter: Planter;
  scene: Scene;
  bloom: boolean;
}

const PALE = "#f2f2f2";
const MID = "#8c8c8c";
const CLAY = "#5a5a5a";
const DARK = "#1a1a1a";

/** The seeded choices everything below is made with. */
function dice(rand: () => number) {
  const range = (low: number, high: number) => low + rand() * (high - low);
  return {
    range,
    int: (low: number, high: number) => Math.floor(range(low, high + 1)),
    chance: (p: number) => rand() < p,
    pick: <T>(items: readonly T[]): T => items[Math.floor(rand() * items.length)],
  };
}
type Dice = ReturnType<typeof dice>;

/** A plant standing on y = 0, and what the rest of the figure needs of it. */
interface Plant {
  parts: Part[];
  height: number;
  /** Where flowers open: a point and the way it faces, in degrees about z. */
  tips: { at: Vec3; lean?: number; scale?: number }[];
  /** A single round top that can wear something: its crown, middle and radius. */
  head?: { top: number; mid: number; r: number };
}

/** A container standing on y = 0. `soil` is where the plant goes. */
interface Pot {
  parts: Part[];
  soil: number;
  r: number;
}

const { sin, cos, sqrt, PI } = Math;
const rad = (deg: number) => (deg * PI) / 180;

// ---- Growing

interface RibOptions {
  ribs: number;
  /** Degrees each rib winds round the body from soil to crown. */
  twist?: number;
  /** Radius of a rib. */
  girth: number;
  /** Heights the outline is sampled at, 0 to 1. */
  levels?: number[];
}
/** Sampled more closely near the crown, where a dome turns quickly. */
const DOMED = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.74, 0.84, 0.91, 0.96, 0.985, 1];

/**
 * The body most cacti share: pale ribs standing out of a dark core, meeting
 * at the crown. `outline` gives the radius at each height from 0 to 1.
 */
function ribbed(
  outline: (s: number) => number,
  height: number,
  { ribs, twist = 0, girth, levels = DOMED }: RibOptions,
): Part[] {
  const core: Vec2[] = levels.map((s) => [outline(s) * 0.94, s * height]);
  const rib: Vec3[] = levels.map((s) => {
    const a = rad(twist * s);
    return [outline(s) * cos(a), s * height, outline(s) * sin(a)];
  });
  return [
    { shape: "lathe", color: DARK, profile: [[0, 0], ...core] },
    // Straight runs between levels: a curve costs the engine ten times the
    // work to build and looks no different in characters.
    { shape: "tube", smooth: false, size: girth, color: PALE, path: rib, repeat: { around: ribs } },
  ];
}

/** Straight sides and a domed top. */
const column = (r: number) => (s: number) => r * (1 - s ** 3.5) ** (1 / 3.5);
/** A globe with its underside cut off by the soil. */
const globe = (r: number) => (s: number) => r * sqrt(Math.max(0, 1 - ((s - 0.42) / 0.58) ** 2));

/** An arm in the xy plane, striped along its length so it matches the ribs. */
const limb = (path: Vec3[], size: number): Part => ({
  shape: "tube",
  size,
  color: PALE,
  path,
  stripe: { color: DARK, every: size * 0.5, axis: "z" },
});

/** Where new pads sprout on the first one, in degrees from its top. */
const FORKS = [
  [-44, 40],
  [-58, 0, 58],
  [34, -52],
  [-34, 50],
] as const;

const species: Record<Species, (d: Dice) => Plant> = {
  saguaro(d) {
    const r = d.range(0.29, 0.36);
    const height = d.range(1.25, 1.5);
    const parts = ribbed(column(r), height, { ribs: d.int(7, 9), girth: r * 0.22 });
    const tips: Plant["tips"] = [{ at: [0, height, 0] }];
    let side = d.pick([0, 180]);
    for (let i = d.int(1, 3); i > 0; i--) {
      const size = d.range(0.14, 0.17);
      const y = height * d.range(0.24, 0.5);
      const out = r + d.range(0.3, 0.46);
      const up = d.range(0.32, 0.7);
      const turn = side + d.range(-25, 25);
      parts.push({
        turn: [0, turn, 0],
        parts: [
          limb(
            [
              [r * 0.5, y, 0],
              [out * 0.86, y + 0.02, 0],
              [out, y + 0.2, 0],
              [out, y + up, 0],
            ],
            size,
          ),
        ],
      });
      tips.push({
        at: [out * cos(rad(turn)), y + up + size, -out * sin(rad(turn))],
        scale: 0.75,
      });
      side += i === 3 ? 180 : 100;
    }
    return { parts, height, tips, head: { top: height, mid: height * 0.8, r } };
  },

  barrel(d) {
    const r = d.range(0.56, 0.7);
    const height = d.range(0.95, 1.2);
    return {
      parts: ribbed(globe(r), height, { ribs: d.int(10, 13), girth: r * 0.13 }),
      height,
      tips: [{ at: [0, height, 0], scale: 1.4 }],
      head: { top: height, mid: height * 0.55, r },
    };
  },

  spiral(d) {
    const r = d.range(0.3, 0.38);
    const height = d.range(1.3, 1.55);
    const twist = d.range(200, 380) * d.pick([1, -1]);
    return {
      parts: ribbed(column(r), height, { ribs: d.int(4, 5), twist, girth: r * 0.36 }),
      height,
      tips: [{ at: [0, height + r * 0.2, 0] }],
      head: { top: height, mid: height * 0.8, r: r * 1.2 },
    };
  },

  totem(d) {
    const beads = d.int(2, 4);
    const r = d.range(0.42, 0.52);
    const height = beads * r * d.range(0.95, 1.1) + 0.25;
    // Each bead is a rounded swelling, a little smaller than the one below.
    const outline = (s: number) => {
      const k = Math.min(beads - 1, Math.floor(s * beads));
      const swell = sin((s * beads - k) * PI) ** 0.6;
      return r * (1 - k * 0.14) * (s < 1 ? 0.42 + 0.58 * swell : 0);
    };
    const levels = Array.from({ length: beads * 6 + 1 }, (_, i) => i / (beads * 6));
    return {
      parts: ribbed(outline, height, { ribs: d.int(7, 9), girth: r * 0.15, levels }),
      height,
      tips: [{ at: [0, height, 0] }],
      head: { top: height, mid: height * (1 - 0.5 / beads), r: r * (1.14 - beads * 0.14) },
    };
  },

  "prickly pear"(d) {
    const tips: Plant["tips"] = [];
    let height = 0;
    const THICK = 0.3;
    const paddle = (w: number, h: number, stretch: number, color: Color): Part => ({
      shape: "lathe",
      color,
      stretch: [1, 1, stretch],
      profile: [
        [0, 0],
        [w * 0.4, h * 0.08],
        [w * 0.8, h * 0.32],
        [w, h * 0.58],
        [w * 0.92, h * 0.78],
        [w * 0.6, h * 0.94],
        [0, h],
      ],
    });
    // Pads grow out of the rim of the pad below, each in its parent's frame.
    // `foot` and `lean` say where that frame is, to know where the tips end up.
    const pad = (w: number, h: number, order: number, foot: Vec2, lean: number): Part[] => {
      const spot = (y: number, x: number): Part => ({
        shape: "ball",
        at: [0, y * h, THICK * w * sqrt(1 - x * x) * 0.95],
        size: 0.05,
        color: DARK,
        repeat: [{ mirror: "z" }, ...(x ? [{ count: 2, step: [x * 2 * w, 0, 0] as Vec3 }] : [])],
      });
      const parts: Part[] = [
        paddle(w, h, THICK, PALE),
        // A dark, flatter pad behind the pale one shows as an outline round it.
        { at: [0, -0.035, 0], parts: [paddle(w * 1.13, h * 1.09, THICK * 0.5, DARK)] },
        spot(0.36, 0),
        spot(0.56, 0.48),
        spot(0.76, 0),
      ];
      const onRim = (a: number): Vec2 => [sin(rad(a)) * w * 0.95, h * 0.58 + cos(rad(a)) * h * 0.4];
      const place = ([x, y]: Vec2): Vec2 => [
        foot[0] + x * cos(rad(lean)) + y * sin(rad(lean)),
        foot[1] - x * sin(rad(lean)) + y * cos(rad(lean)),
      ];
      const crown = place([0, h]);
      height = Math.max(height, crown[1]);

      const buds =
        order === 0 ? d.pick(FORKS) : order === 1 && d.chance(0.6) ? [d.pick([-30, 30])] : [];
      for (const a of buds) {
        const scale = d.range(0.74, 0.88);
        const [x, y] = onRim(a);
        const roll = a * d.range(0.8, 1);
        parts.push({
          at: [x, y, 0],
          turn: [0, d.range(-20, 20), -roll],
          parts: pad(w * scale, h * scale, order + 1, place([x, y]), lean + roll),
        });
      }
      if (!buds.length) {
        tips.push({ at: [crown[0], crown[1], 0], lean: -lean, scale: 0.85 });
        for (const a of [-52, 52]) {
          if (d.chance(0.45)) continue;
          const [x, y] = onRim(a);
          parts.push({
            shape: "ball",
            at: [x, y + 0.06, 0],
            turn: [0, 0, -a],
            size: [0.075, 0.12, 0.075],
            color: MID,
          });
        }
      }
      return parts;
    };
    const lean = d.range(-8, 8);
    const parts: Part[] = [
      { turn: [0, 0, -lean], parts: pad(d.range(0.46, 0.54), d.range(0.78, 0.9), 0, [0, 0], lean) },
    ];
    return { parts, height, tips };
  },

  "moon cactus"(d) {
    const stem = d.range(0.75, 0.95);
    const r = d.range(0.42, 0.5);
    const h = r * 1.65;
    const height = stem + h - 0.1;
    const parts: Part[] = [
      { shape: "cylinder", at: [0, stem / 2, 0], size: [0.14, stem], color: DARK },
      {
        shape: "box",
        at: [0.13, stem / 2, 0],
        size: [0.2, stem, 0.1],
        round: 0.05,
        color: MID,
        repeat: { around: 3 },
      },
      { at: [0, stem - 0.1, 0], parts: ribbed(globe(r), h, { ribs: 8, girth: r * 0.2 }) },
      {
        shape: "ball",
        at: [r * 0.95, stem + h * 0.3, 0],
        size: r * 0.3,
        color: PALE,
        repeat: { around: d.int(3, 5) },
      },
    ];
    return {
      parts,
      height,
      tips: [{ at: [0, height, 0] }],
      head: { top: height, mid: stem + h * 0.4, r: r * 1.1 },
    };
  },

  candelabra(d) {
    const size = d.range(0.115, 0.14);
    const height = d.range(1.45, 1.65);
    const tiers = d.int(1, 2);
    const around = tiers === 2 ? 2 : d.int(3, 4);
    const parts = ribbed(column(size * 1.35), height, { ribs: 6, girth: size * 0.4 });
    const tips: Plant["tips"] = [{ at: [0, height, 0] }];
    for (let i = 0; i < tiers; i++) {
      const out = tiers === 2 ? 0.42 + i * 0.42 : d.range(0.5, 0.68);
      const y = height * (tiers === 2 ? 0.42 - i * 0.22 : 0.3);
      const top = height * d.range(0.82, 0.96) - i * 0.12;
      parts.push({
        repeat: { around },
        parts: [
          limb(
            [
              [0, y, 0],
              [out * 0.55, y + 0.03, 0],
              [out * 0.95, y + 0.24, 0],
              [out, y + 0.5, 0],
              [out, top, 0],
            ],
            size,
          ),
        ],
      });
      for (let k = 0; k < around; k++) {
        const a = (k / around) * 2 * PI;
        tips.push({ at: [out * cos(a), top + size, -out * sin(a)], scale: 0.5 });
      }
    }
    return { parts, height, tips };
  },

  pincushion(d) {
    const parts: Part[] = [];
    const tips: Plant["tips"] = [];
    const cushion = (at: Vec3, r: number) => {
      // Spots in staggered rings, fewer towards the crown.
      const ring = (lat: number, around: number, turn: number): Part => ({
        turn: [0, turn, 0],
        parts: [
          {
            shape: "ball",
            at: [r * cos(rad(lat)), r * sin(rad(lat)), 0],
            size: Math.max(0.05, r * 0.13),
            color: DARK,
            repeat: { around },
          },
        ],
      });
      const rings =
        r > 0.4
          ? [ring(-4, 8, 0), ring(28, 7, 24), ring(60, 4, 0)]
          : [ring(8, 6, 0), ring(50, 4, 30)];
      parts.push({ at, parts: [{ shape: "ball", size: r, color: PALE }, ...rings] });
      tips.push({ at: [at[0], at[1] + r, at[2]], scale: r * 2.2 });
    };
    const r = d.range(0.44, 0.54);
    cushion([0, r * 0.75, 0], r);
    const count = d.int(2, 4);
    const start = d.range(0, 360);
    for (let i = 0; i < count; i++) {
      const a = rad(start + (i / count) * 360);
      const small = r * d.range(0.45, 0.68);
      const out = r + small * 0.55;
      cushion([out * cos(a), small * 0.75, out * sin(a)], small);
    }
    return {
      parts,
      height: r * 1.75,
      tips,
      head: { top: r * 1.75, mid: r * 0.9, r },
    };
  },

  crest(d) {
    const count = d.int(4, 5) * 2 + 1;
    const r = d.range(1.15, 1.35);
    const spread = d.range(68, 84);
    const wave = d.range(0.06, 0.14);
    const parts: Part[] = [];
    for (let i = 0; i < count; i++) {
      const a = rad(-spread + (i / (count - 1)) * 2 * spread);
      const z = wave * sin(i * 1.7);
      const long = r * (0.86 + 0.14 * cos(a));
      parts.push({
        shape: "tube",
        size: (r * rad(spread) * 1.05) / count,
        color: i % 2 ? DARK : PALE,
        path: [
          [0, 0, 0],
          [sin(a) * long * 0.45, cos(a) * long * 0.45 + 0.06, z * 0.5],
          [sin(a) * long * 0.9, cos(a) * long * 0.9 + 0.1, z],
        ],
      });
    }
    return { parts, height: r + 0.1, tips: [{ at: [0, r + 0.12, 0] }] };
  },

  trailing(d) {
    const around = d.int(5, 7);
    const links = 6;
    const reach = d.range(0.72, 0.92);
    const drop = d.range(0.2, 0.42);
    const arc = (t: number): Vec2 => [
      0.08 + reach * t ** 0.85,
      0.2 + 1.9 * t * (1 - t) * 1.1 - drop * t ** 3,
    ];
    const chain: Part[] = [];
    for (let i = 0; i < links; i++) {
      const [x0, y0] = arc(i / links);
      const [x1, y1] = arc((i + 1) / links);
      chain.push({
        shape: "ball",
        at: [(x0 + x1) / 2, (y0 + y1) / 2, 0],
        turn: [0, 0, (Math.atan2(y1 - y0, x1 - x0) * 180) / PI],
        size: [Math.hypot(x1 - x0, y1 - y0) * 0.58, 0.055, 0.115],
        color: i % 2 ? DARK : PALE,
      });
    }
    const [x, y] = arc(1);
    chain.push({ shape: "ball", at: [x, y - 0.05, 0], size: [0.11, 0.13, 0.11], color: MID });
    return { parts: [{ parts: chain, repeat: { around } }], height: 0.72, tips: [] };
  },
};

// ---- Potting

const planters: Record<Planter, (d: Dice) => Pot> = {
  terracotta(d) {
    const r = d.range(0.5, 0.58);
    return {
      soil: 0.58,
      r,
      parts: [
        { shape: "cone", at: [0, 0.22, 0], size: [r * 0.66, r * 0.9, 0.44], color: CLAY },
        { shape: "cylinder", at: [0, 0.5, 0], size: [r * 1.08, 0.18], color: PALE },
      ],
    };
  },
  zigzag(d) {
    const r = d.range(0.5, 0.58);
    const teeth = d.int(7, 9);
    const path: Vec3[] = Array.from({ length: teeth * 2 }, (_, i) => {
      const a = (i / (teeth * 2)) * 2 * PI;
      return [r * 1.02 * cos(a), i % 2 ? 0.4 : 0.16, r * 1.02 * sin(a)];
    });
    return {
      soil: 0.56,
      r,
      parts: [
        { shape: "cylinder", at: [0, 0.28, 0], size: [r, 0.56], color: DARK },
        { shape: "tube", path, size: 0.045, smooth: false, closed: true, color: PALE },
      ],
    };
  },
  checker(d) {
    const r = d.range(0.52, 0.58);
    const n = 6;
    const tile = (y: number, turn: number): Part => ({
      turn: [0, turn, 0],
      parts: [
        {
          shape: "box",
          at: [r * 0.9, y, 0],
          size: [r * 0.24, 0.2, (r * 2 * PI) / (n * 2)],
          round: 0.01,
          color: PALE,
          repeat: { around: n },
        },
      ],
    });
    return {
      soil: 0.6,
      r,
      parts: [
        { shape: "cylinder", at: [0, 0.3, 0], size: [r, 0.6], color: DARK },
        tile(0.1, 0),
        tile(0.3, 180 / n),
        tile(0.5, 0),
      ],
    };
  },
  fluted(d) {
    const r = d.range(0.46, 0.54);
    return {
      soil: 0.56,
      r,
      parts: [
        { shape: "cylinder", at: [0, 0.28, 0], size: [r, 0.54], color: DARK },
        {
          shape: "cylinder",
          at: [r, 0.28, 0],
          size: [0.07, 0.5],
          color: PALE,
          repeat: { around: 12 },
        },
      ],
    };
  },
  stand(d) {
    const r = d.range(0.5, 0.58);
    const legs = d.int(3, 4);
    return {
      soil: 0.72,
      r,
      parts: [
        {
          shape: "lathe",
          smooth: true,
          color: PALE,
          profile: [
            [0, 0.26],
            [r * 0.7, 0.3],
            [r, 0.5],
            [r, 0.72],
            [0, 0.72],
          ],
        },
        {
          shape: "tube",
          size: 0.045,
          color: DARK,
          smooth: false,
          path: [
            [r * 1.05, 0.6, 0],
            [r * 1.2, 0, 0],
          ],
          repeat: { around: legs },
        },
        { shape: "ring", at: [0, 0.46, 0], size: [r * 1.06, 0.04], color: DARK },
      ],
    };
  },
  teacup(d) {
    const r = d.range(0.46, 0.54);
    return {
      soil: 0.5,
      r,
      parts: [
        { shape: "cylinder", at: [0, 0.04, 0], size: [r * 1.55, 0.07], color: PALE },
        {
          shape: "lathe",
          smooth: true,
          color: PALE,
          profile: [
            [0, 0.06],
            [r * 0.5, 0.08],
            [r * 0.86, 0.26],
            [r, 0.52],
            [0, 0.5],
          ],
        },
        { shape: "ring", at: [0, 0.44, 0], size: [r * 0.98, 0.04], color: DARK },
        {
          shape: "tube",
          size: 0.05,
          color: DARK,
          path: [
            [r * 0.92, 0.44, 0],
            [r * 1.4, 0.44, 0],
            [r * 1.36, 0.2, 0],
            [r * 0.75, 0.18, 0],
          ],
        },
      ],
    };
  },
  tray(d) {
    const w = d.range(1.25, 1.5);
    return {
      soil: 0.32,
      r: w * 0.4,
      parts: [
        { shape: "box", at: [0, 0.18, 0], size: [w, 0.2, w * 0.66], round: 0.05, color: DARK },
        {
          shape: "box",
          at: [0, 0.29, 0],
          size: [w * 1.06, 0.07, w * 0.72],
          round: 0.03,
          color: PALE,
        },
        {
          shape: "box",
          at: [w * 0.38, 0.04, w * 0.22],
          size: [0.16, 0.1, 0.12],
          color: PALE,
          repeat: [{ mirror: "x" }, { mirror: "z" }],
        },
        {
          shape: "ball",
          at: [w * d.range(0.32, 0.4) * d.pick([1, -1]), 0.36, w * 0.14],
          size: [0.13, 0.1, 0.11],
          color: MID,
        },
      ],
    };
  },
  tin(d) {
    const r = d.range(0.46, 0.52);
    return {
      soil: 0.62,
      r,
      parts: [
        {
          shape: "cylinder",
          at: [0, 0.31, 0],
          size: [r, 0.62],
          color: PALE,
          stripe: { color: DARK, every: 0.09, axis: "y" },
        },
        { shape: "ring", at: [0, 0.61, 0], size: [r, 0.035], color: PALE },
      ],
    };
  },
  sleeper(d) {
    const r = d.range(0.6, 0.66);
    const line = (path: Vec3[]): Part => ({ shape: "tube", size: 0.05, color: DARK, path });
    return {
      soil: 0.7,
      r: r * 0.8,
      parts: [
        {
          shape: "lathe",
          smooth: true,
          color: PALE,
          profile: [
            [0, 0],
            [r * 0.72, 0.02],
            [r, 0.34],
            [r * 0.84, 0.68],
            [0, 0.7],
          ],
        },
        {
          repeat: { mirror: "x" },
          parts: [
            line([
              [0.14, 0.45, r * 0.94],
              [0.26, 0.36, r * 0.94],
              [0.38, 0.45, r * 0.8],
            ]),
          ],
        },
        line([
          [-0.09, 0.21, r * 0.93],
          [0, 0.16, r * 0.92],
          [0.09, 0.21, r * 0.93],
        ]),
      ],
    };
  },
  terminal(d) {
    const w = d.range(1.2, 1.35);
    return {
      soil: 0.82,
      r: 0.45,
      parts: [
        { shape: "box", at: [0, 0.45, 0], size: [w, 0.76, 0.74], round: 0.06, color: PALE },
        {
          shape: "box",
          at: [0, 0.46, 0.36],
          size: [w * 0.84, 0.54, 0.06],
          round: 0.02,
          color: DARK,
        },
        { shape: "box", at: [0, 0.04, 0], size: [w * 0.7, 0.08, 0.6], color: DARK },
        {
          shape: "tube",
          size: 0.045,
          smooth: false,
          color: PALE,
          path: [
            [-w * 0.32, 0.62, 0.41],
            [-w * 0.18, 0.48, 0.41],
            [-w * 0.32, 0.34, 0.41],
          ],
        },
        {
          shape: "box",
          at: [0.06, 0.33, 0.41],
          size: [0.28, 0.09, 0.06],
          color: PALE,
          glow: 1,
          blink: true,
        },
      ],
    };
  },
  island(d) {
    const r = d.range(0.72, 0.86);
    return {
      soil: 0.62,
      r,
      parts: [
        { shape: "ball", at: [0, 0.54, 0], size: [r, 0.14, r], color: PALE },
        {
          shape: "cone",
          at: [0, 0.34, 0],
          size: [r * 0.42, r * 0.92, 0.36],
          color: CLAY,
          rough: 0.7,
        },
        {
          shape: "cone",
          at: [r * 0.08, 0.06, 0],
          size: [0, r * 0.45, 0.34],
          color: CLAY,
          rough: 0.7,
        },
        {
          shape: "ball",
          at: [r * 0.66, 0.62, 0.12],
          size: [0.14, 0.12, 0.12],
          color: DARK,
          repeat: { around: d.int(2, 3) },
        },
      ],
    };
  },
};

// ---- Blooming

function flower({ at, lean = 0, scale = 1 }: Plant["tips"][number], petals: number): Part {
  return {
    at,
    turn: [0, 0, lean],
    parts: [
      {
        shape: "ball",
        at: [0, 0.12 * scale, 0.15 * scale],
        turn: [-52, 0, 0],
        size: [0.08 * scale, 0.045 * scale, 0.19 * scale],
        color: [MID, DARK],
        repeat: { around: petals },
      },
      { shape: "ball", at: [0, 0.1 * scale, 0], size: 0.1 * scale, color: PALE },
    ],
  };
}

// ---- Staging

interface Stage {
  soil: number;
  pot: Pot;
  plant: Plant;
}

const scenes: Record<Scene, (d: Dice, stage: Stage) => Part[]> = {
  none: () => [],
  moon(d, { soil, plant }) {
    const side = d.pick([1, -1]);
    const y = soil + Math.max(1.2, plant.height * 0.85);
    const outer: Vec2[] = [];
    const inner: Vec2[] = [];
    for (let i = 0; i <= 6; i++) {
      const a = rad(-80 + (i / 6) * 160);
      outer.push([0.3 * cos(a) * side, 0.3 * sin(a)]);
      inner.unshift([(0.3 * cos(a) * 0.45 + 0.02) * side, 0.27 * sin(a)]);
    }
    const star = (x: number, sy: number, z: number, s: number): Part => ({
      shape: "plate",
      at: [x, sy, z],
      size: 0.05,
      color: PALE,
      points: Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * 2 * PI;
        const q = i % 2 ? s * 0.35 : s;
        return [q * cos(a), q * sin(a)] as Vec2;
      }),
    });
    return [
      {
        shape: "plate",
        at: [side * 0.85, y, 0],
        size: 0.1,
        color: MID,
        points: [...outer, ...inner],
      },
      star(-side * 0.85, y - 0.1, 0.1, 0.12),
      star(-side * 1.05, y - 0.55, -0.2, 0.09),
    ];
  },
  sun(d, { soil, plant }) {
    // Rays standing behind the plant, like the ones on a playing card.
    const y = soil + plant.height * 0.42;
    const rays = d.int(4, 5) * 2 + 1;
    return Array.from({ length: rays }, (_, i): Part => {
      const a = 8 + (i / (rays - 1)) * 164;
      const long = i % 2 ? 0.2 : 0.36;
      const r = plant.height * 0.62 + 0.18 + long / 2;
      return {
        shape: "box",
        at: [cos(rad(a)) * r, y + sin(rad(a)) * r, -0.12],
        turn: [0, 0, a],
        size: [long, 0.09, 0.09],
        color: MID,
      };
    });
  },
  hoop(_d, { soil, plant }) {
    const r = (soil + plant.height) * 0.5;
    return [
      {
        shape: "ring",
        at: [0, r + 0.05, -0.1],
        turn: [90, 0, 0],
        size: [r + 0.05, 0.05],
        color: MID,
      },
    ];
  },
  orbit(d, { soil, plant }) {
    const r = d.range(1.0, 1.15);
    return [
      {
        at: [0, soil + plant.height * 0.55, 0],
        turn: [d.range(10, 18), 0, d.range(-16, 16)],
        parts: [
          { shape: "ring", size: [r, 0.035], color: MID },
          { shape: "ball", at: [r, 0, 0], size: 0.13, color: DARK },
        ],
      },
    ];
  },
  balloon(d, { soil, pot, plant }) {
    const side = d.pick([1, -1]);
    const y = soil + Math.max(1.2, plant.height * 0.85);
    const x = side * d.range(0.8, 0.95);
    return [
      { shape: "ball", at: [x, y, 0], size: [0.27, 0.32, 0.27], color: MID },
      {
        shape: "tube",
        size: 0.022,
        color: DARK,
        path: [
          [x, y - 0.3, 0],
          [x * 0.92, y - 0.6, 0.05],
          [side * pot.r, soil, 0],
        ],
      },
    ];
  },
  bird(d, { soil, plant }) {
    const [x, y] = plant.tips[0]?.at ?? [0, plant.height, 0];
    const side = d.pick([1, -1]);
    return [
      {
        at: [x, soil + y + 0.17, 0],
        turn: [0, side > 0 ? 0 : 180, 0],
        parts: [
          { shape: "ball", size: [0.25, 0.17, 0.17], turn: [0, 0, 14], color: MID },
          { shape: "ball", at: [0.19, 0.19, 0], size: 0.14, color: DARK },
          {
            shape: "cone",
            at: [0.38, 0.18, 0],
            turn: [0, 0, -90],
            size: [0.065, 0, 0.17],
            color: PALE,
          },
          {
            shape: "box",
            at: [-0.33, -0.05, 0],
            turn: [0, 0, 18],
            size: [0.32, 0.07, 0.14],
            color: DARK,
          },
        ],
      },
    ];
  },
  rain(d, { soil, plant }) {
    const y = soil + plant.height + 0.55;
    return [
      { shape: "ball", at: [0, y, 0], size: [0.5, 0.2, 0.26], color: MID },
      { shape: "ball", at: [-0.18, y + 0.14, 0], size: [0.24, 0.2, 0.2], color: PALE },
      { shape: "ball", at: [0.16, y + 0.1, 0], size: [0.2, 0.17, 0.2], color: PALE },
      {
        shape: "sparks",
        at: [0, y - 0.45, 0],
        size: [0.6, 0.4, 0.6],
        count: d.int(40, 60),
        speed: -2,
        chars: "|'",
        color: "ink",
      },
    ];
  },
  ufo(_d, { soil, plant }) {
    const y = soil + plant.height + 0.5;
    return [
      { shape: "ball", at: [0, y + 0.1, 0], size: [0.24, 0.2, 0.24], color: PALE },
      { shape: "ball", at: [0, y, 0], size: [0.6, 0.11, 0.6], color: DARK },
      { shape: "ball", at: [0.5, y - 0.02, 0], size: 0.06, color: PALE, repeat: { around: 8 } },
      {
        shape: "sparks",
        at: [0, y - 0.45, 0],
        size: [0.75, 0.25, 0.7],
        count: 60,
        speed: 1.4,
        chars: ":.'",
        color: "ink",
      },
    ];
  },
  hat(d, { soil, plant }) {
    const { top, r } = plant.head!;
    const k = Math.max(0.3, r * 0.75);
    return [
      {
        at: [0, soil + top - 0.08, 0],
        turn: [0, 0, d.range(-9, 9)],
        parts: [
          {
            shape: "lathe",
            smooth: true,
            color: MID,
            profile: [
              [0, 0.02],
              [k * 1.6, 0],
              [k * 2.1, 0.14],
              [k * 1.6, 0.08],
              [k * 0.9, 0.08],
              [k * 0.62, 0.42],
              [0, 0.5],
            ],
          },
          { shape: "ring", at: [0, 0.12, 0], size: [k * 0.84, 0.045], color: DARK },
        ],
      },
    ];
  },
  party(d, { soil, plant }) {
    const { top, r } = plant.head!;
    const k = Math.min(0.3, r * 0.95);
    return [
      {
        at: [0, soil + top - 0.06, 0],
        turn: [0, 0, d.range(-14, 14)],
        parts: [
          {
            shape: "cone",
            at: [0, 0.28, 0],
            size: [k, 0, 0.62],
            color: PALE,
            stripe: { color: DARK, every: 0.13, axis: "y" },
          },
          { shape: "ball", at: [0, 0.6, 0], size: 0.1, color: MID },
        ],
      },
    ];
  },
  shades(_d, { soil, plant }) {
    const { mid, r } = plant.head!;
    const w = Math.max(0.16, r * 0.42);
    return [
      {
        at: [0, soil + mid, r * 1.12],
        parts: [
          {
            shape: "box",
            at: [w * 1.15, 0, 0],
            size: [w * 1.9, w * 1.3, 0.08],
            round: 0.04,
            color: DARK,
            repeat: { mirror: "x" },
          },
          { shape: "box", at: [0, w * 0.4, 0], size: [w * 4.4, 0.07, 0.1], color: DARK },
        ],
      },
    ];
  },
  headphones(_d, { soil, plant }) {
    const { mid, top, r } = plant.head!;
    const y = soil + mid;
    const h = top - mid + 0.12;
    const x = r * 1.18;
    return [
      {
        shape: "tube",
        size: 0.06,
        color: DARK,
        path: [
          [-x, y, 0],
          [-x * 0.8, y + h * 0.72, 0],
          [0, y + h, 0],
          [x * 0.8, y + h * 0.72, 0],
          [x, y, 0],
        ],
      },
      {
        shape: "cylinder",
        at: [x, y, 0],
        turn: [0, 0, 90],
        size: [0.2, 0.16],
        color: MID,
        repeat: { mirror: "x" },
      },
    ];
  },
  scarf(d, { soil, plant }) {
    const { r, top, mid } = plant.head!;
    const y = soil + mid - (top - mid) * 0.9;
    const side = d.pick([1, -1]);
    return [
      {
        at: [0, y, 0],
        turn: [0, 0, side * 6],
        parts: [
          { shape: "ring", size: [r * 1.06, 0.1], color: MID },
          {
            shape: "box",
            at: [side * r * 0.45, -0.25, r * 1.1],
            turn: [0, 0, side * 8],
            size: [0.2, 0.46, 0.09],
            color: MID,
            stripe: { color: DARK, every: 0.1, axis: "y" },
          },
        ],
      },
    ];
  },
};

// ---- Putting it together

const HEADED: Species[] = ["saguaro", "barrel", "spiral", "totem", "moon cactus", "pincushion"];
const WIDE: Species[] = ["prickly pear", "crest", "trailing"];

/** Which plants each scene suits. A scene not listed suits them all. */
const SUITED: Partial<Record<Scene, (of: Species) => boolean>> = {
  // Drawn around the plant, so a wide one would run into them.
  sun: (of) => !WIDE.includes(of),
  hoop: (of) => !WIDE.includes(of),
  orbit: (of) => !WIDE.includes(of) && of !== "candelabra",
  moon: (of) => of !== "prickly pear",
  // Weather hangs overhead and needs a low plant to leave it headroom.
  rain: (of) => ["barrel", "pincushion", "crest", "trailing"].includes(of),
  ufo: (of) => ["barrel", "pincushion", "crest", "trailing"].includes(of),
  // Worn, so there has to be one head to wear them.
  hat: (of) => HEADED.includes(of),
  party: (of) => HEADED.includes(of),
  shades: (of) => HEADED.includes(of),
  headphones: (of) => HEADED.includes(of),
  // An arm would come out through a scarf.
  scarf: (of) => ["barrel", "spiral", "totem"].includes(of),
};
export const suits = (scene: Scene, of: Species): boolean => SUITED[scene]?.(of) ?? true;

const tidy = (_key: string, value: unknown) =>
  typeof value === "number" ? Math.round(value * 100) / 100 : value;

export function growCactus(rand: () => number, fixed: Partial<Traits> = {}): Figure {
  const d = dice(rand);
  const kind = fixed.species ?? d.pick(SPECIES);
  const potting = fixed.planter ?? d.pick(PLANTERS);
  const quiet = d.chance(0.15);
  const scene = fixed.scene ?? (quiet ? "none" : d.pick(SCENES.filter((s) => suits(s, kind))));
  const bloom = fixed.bloom ?? d.chance(0.55);

  const pot = planters[potting](d);
  const plant = species[kind](d);
  const stage: Stage = { soil: pot.soil, pot, plant };
  // Whatever sits on the crown takes the place of the flower there.
  const crowned = ["hat", "party", "headphones", "bird"].includes(scene);
  const petals = d.int(3, 4) * 2;
  const flowers = bloom
    ? plant.tips.filter((_, i) => !(crowned && i === 0)).map((tip) => flower(tip, petals))
    : [];
  const figure: Figure = {
    name: `${kind}, ${potting}${scene === "none" ? "" : `, ${scene}`}`,
    tilt: d.range(10, 17),
    front: true,
    air: "none",
    parts: [
      ...pot.parts,
      { at: [0, pot.soil, 0], parts: [...plant.parts, ...flowers] },
      ...scenes[scene](d, stage),
    ],
  };
  return JSON.parse(JSON.stringify(figure, tidy));
}
