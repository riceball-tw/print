import { check } from "spinning-ascii";
import type { Part } from "spinning-ascii";
import { describe, expect, it } from "vitest";
import { growCactus, PLANTERS, SCENES, SPECIES, suits } from "./cactus";

/** A repeatable stream of numbers from 0 to 1; any will do here. */
function stream(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const flat = (parts: Part[]): Part[] =>
  parts.flatMap((part) => ("parts" in part ? [part, ...flat(part.parts)] : [part]));

describe("growCactus", () => {
  it("grows every species in every planter and scene it suits", () => {
    for (const species of SPECIES) {
      for (const planter of PLANTERS) {
        for (const scene of SCENES.filter((s) => suits(s, species))) {
          for (const bloom of [true, false]) {
            const figure = growCactus(stream(7), { species, planter, scene, bloom });
            expect(check(figure), figure.name).toEqual([]);
          }
        }
      }
    }
  });

  it("stays valid and small across many seeds", () => {
    for (let seed = 0; seed < 1000; seed++) {
      const figure = growCactus(stream(seed));
      expect(check(figure), `seed ${seed}, ${figure.name}`).toEqual([]);
      // It is inlined in the page, so it must not grow without anyone noticing.
      expect(JSON.stringify(figure).length, figure.name).toBeLessThan(9000);
    }
  });

  it("reaches every species, planter and scene by chance", () => {
    const names = Array.from({ length: 1000 }, (_, seed) => growCactus(stream(seed * 7919)).name!);
    const seen = new Set(names.flatMap((name) => name.split(", ")));
    for (const trait of [...SPECIES, ...PLANTERS, ...SCENES.filter((s) => s !== "none")]) {
      expect(seen, trait).toContain(trait);
    }
  });

  it("only dresses plants that have a head", () => {
    expect(suits("hat", "saguaro")).toBe(true);
    expect(suits("hat", "prickly pear")).toBe(false);
    expect(suits("none", "prickly pear")).toBe(true);
  });

  it("adds flowers when in bloom", () => {
    const traits = { species: "barrel", planter: "terracotta", scene: "none" } as const;
    const count = (bloom: boolean) =>
      flat(growCactus(stream(1), { ...traits, bloom }).parts).length;
    expect(count(true)).toBeGreaterThan(count(false));
  });
});
