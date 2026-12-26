export const themeStorageKey = "theme";
export const styleStorageKey = "style";

export type Theme = "light" | "dark";

/**
 * Color styles, in cycle order. The style is the flavor; the theme
 * (light/dark) is the reading environment. Each style defines both
 * variants in `src/styles/global.css`, keyed by `data-style` + `data-theme`.
 */
export const styles = ["paper", "spruce", "cobalt", "tomato", "rose"] as const;

export type Style = (typeof styles)[number];

/** Return a supported theme, falling back to the site's default palette. */
export function getTheme(value: string | null): Theme {
  return value === "dark" ? "dark" : "light";
}

/** Return the other available theme. */
export function toggleTheme(theme: Theme): Theme {
  return theme === "light" ? "dark" : "light";
}

/** Return a supported style, falling back to the default paper style. */
export function getStyle(value: string | null): Style {
  return styles.includes(value as Style) ? (value as Style) : "paper";
}

/** Return the next style in the cycle, wrapping back to paper. */
export function nextStyle(style: Style): Style {
  return styles[(styles.indexOf(style) + 1) % styles.length];
}
