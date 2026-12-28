import { describe, expect, it } from "vitest";
import { asciiFigureForSlug } from "./asciiFigure";

describe("asciiFigureForSlug", () => {
  it("is deterministic for a slug", () => {
    expect(asciiFigureForSlug("ai-code-review-checklist")).toBe(
      asciiFigureForSlug("ai-code-review-checklist"),
    );
  });

  it("returns a figure JSON with parts", () => {
    const figure = JSON.parse(asciiFigureForSlug("hello-world"));
    expect(figure.parts.length).toBeGreaterThan(2);
    for (const part of figure.parts) {
      expect(typeof part.shape).toBe("string");
    }
  });

  it("uses the authored figure when one exists for the slug", () => {
    const figure = JSON.parse(asciiFigureForSlug("astro-islands-explained"));
    expect(figure.name).toBe("islands");
  });

  it("gives every slug its own figure", () => {
    const figures = new Set(
      Array.from({ length: 500 }, (_, i) => asciiFigureForSlug(`post-${i}`)),
    );
    expect(figures.size).toBe(500);
  });
});
