// Every post gets its own spinning-ascii figure beside its title. A post can
// carry an authored figure related to its topic: drop a spinning-ascii figure
// JSON at src/ascii-figures/<slug>.json and it is used as-is, in every
// language. Posts without one get a cactus grown from the slug (see cactus.ts):
// the same slug always grows the same cactus, in every language, and no two
// slugs share one in practice.
//
// The figure is returned as the JSON string spinning-ascii accepts in its
// `figure` attribute. Parts are grey because the component paints the whole
// figure in the theme's ink color via --ascii-color; shading comes from the
// light, not the part colors.

import { growCactus } from "./cactus";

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

const authored = import.meta.glob<{ default: unknown }>("../ascii-figures/*.json", {
  eager: true,
});
const authoredBySlug = new Map(
  Object.entries(authored).map(([path, mod]) => [
    path
      .split("/")
      .pop()!
      .replace(/\.json$/, ""),
    mod.default,
  ]),
);

export function asciiFigureForSlug(slug: string): string {
  const figure = authoredBySlug.get(slug);
  if (figure) return JSON.stringify(figure);
  return JSON.stringify(growCactus(rng(hashSlug(slug))));
}
