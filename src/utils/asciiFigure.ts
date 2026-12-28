// MVP: every post gets a spinning-ascii figure beside its title, picked
// deterministically from the slug so the same post always shows the same
// figure (in every language, since slugs match across translations).
// The list is a curated subset of spinning-ascii's built-in figures:
// objects that stay readable as a silhouette at title size and sit well
// next to technical writing.
export const ASCII_FIGURES = [
  "arcade machine",
  "bonsai",
  "cactus",
  "camera",
  "cassette",
  "castle",
  "cat",
  "coffee machine",
  "computer",
  "diamond",
  "donut",
  "envelope",
  "floppy disk",
  "gramophone",
  "handheld game",
  "helix",
  "hourglass",
  "joystick",
  "key",
  "light bulb",
  "padlock",
  "planet",
  "robot",
  "rocket",
  "satellite",
  "server",
  "telephone",
  "television",
  "tree",
  "typewriter",
] as const;

export function asciiFigureForSlug(slug: string): string {
  // FNV-1a: tiny, stable across builds and languages.
  let hash = 0x811c9dc5;
  for (let i = 0; i < slug.length; i++) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return ASCII_FIGURES[(hash >>> 0) % ASCII_FIGURES.length];
}
