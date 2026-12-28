import { describe, expect, it } from "vitest";
import { getStyle, getTheme, nextStyle, styles, toggleTheme, type Style } from "@/utils/theme";

describe("getTheme", () => {
  it("uses the saved dark preference", () => {
    expect(getTheme("dark")).toBe("dark");
  });

  it("falls back to the light theme for missing or invalid preferences", () => {
    expect(getTheme(null)).toBe("light");
    expect(getTheme("system")).toBe("light");
  });
});

describe("toggleTheme", () => {
  it("switches between the available themes", () => {
    expect(toggleTheme("light")).toBe("dark");
    expect(toggleTheme("dark")).toBe("light");
  });
});

describe("getStyle", () => {
  it("uses the saved style preference", () => {
    expect(getStyle("cobalt")).toBe("cobalt");
  });

  it("falls back to paper for missing or invalid preferences", () => {
    expect(getStyle(null)).toBe("paper");
    expect(getStyle("coal")).toBe("paper");
  });
});

describe("nextStyle", () => {
  it("cycles through every style and wraps back to paper", () => {
    const visited: Style[] = [styles[0]];
    for (let i = 0; i < styles.length; i++) {
      visited.push(nextStyle(visited[visited.length - 1]));
    }
    expect(visited).toEqual([...styles, "paper"]);
  });
});
