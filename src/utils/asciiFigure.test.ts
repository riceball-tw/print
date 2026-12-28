import { describe, expect, it } from "vitest";
import { ASCII_FIGURES, asciiFigureForSlug } from "./asciiFigure";

describe("asciiFigureForSlug", () => {
  it("is deterministic for a slug", () => {
    expect(asciiFigureForSlug("ai-code-review-checklist")).toBe(
      asciiFigureForSlug("ai-code-review-checklist"),
    );
  });

  it("always returns a curated figure", () => {
    for (const slug of ["a", "hello-world", "p-vs-np-problem", "uptime-kuma"]) {
      expect(ASCII_FIGURES).toContain(asciiFigureForSlug(slug));
    }
  });

  it("spreads different slugs across figures", () => {
    const picked = new Set(
      Array.from({ length: 100 }, (_, i) => asciiFigureForSlug(`post-${i}`)),
    );
    expect(picked.size).toBeGreaterThan(ASCII_FIGURES.length / 2);
  });
});
