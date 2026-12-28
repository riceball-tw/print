import { expect, test } from "@playwright/test";

test("the theme toggle changes the palette and keeps the choice after reload", async ({ page }) => {
  await page.goto("/en/");

  const toggle = page.getByRole("button", { name: /theme/i });
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveText("[light]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const lightBackground = await page
    .locator("html")
    .evaluate((element) => getComputedStyle(element).backgroundColor);

  await toggle.click();
  await expect(toggle).toHaveText("[dark]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() =>
      page.locator("html").evaluate((element) => getComputedStyle(element).backgroundColor),
    )
    .not.toBe(lightBackground);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("the style toggle cycles color styles independently of the theme", async ({ page }) => {
  await page.goto("/en/");

  const styleToggle = page.getByTestId("style-toggle");
  await expect(styleToggle).toBeVisible();
  await expect(styleToggle).toHaveText("[paper]");
  await expect(page.locator("html")).toHaveAttribute("data-style", "paper");

  for (const style of ["spruce", "cobalt", "tomato", "rose", "paper"]) {
    await styleToggle.click();
    await expect(styleToggle).toHaveText(`[${style}]`);
    await expect(page.locator("html")).toHaveAttribute("data-style", style);
    // Cycling the style never touches the reading environment.
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  }
  await expect.poll(() => page.evaluate(() => localStorage.getItem("style"))).toBe("paper");

  // The style survives a theme change and a reload.
  await styleToggle.click();
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-style", "spruce");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-style", "spruce");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(styleToggle).toHaveText("[spruce]");
});

// Ground color for every style in both themes, as computed on <html>.
const grounds: Array<[string, string, string]> = [
  ["paper", "light", "rgb(255, 255, 255)"],
  ["paper", "dark", "rgb(17, 17, 19)"],
  ["spruce", "light", "rgb(243, 246, 241)"],
  ["spruce", "dark", "rgb(15, 43, 35)"],
  ["cobalt", "light", "rgb(244, 246, 254)"],
  ["cobalt", "dark", "rgb(29, 59, 196)"],
  ["tomato", "light", "rgb(255, 247, 238)"],
  ["tomato", "dark", "rgb(201, 50, 28)"],
  ["rose", "light", "rgb(248, 211, 216)"],
  ["rose", "dark", "rgb(109, 16, 48)"],
];

test("every style paints its ground in light and dark", async ({ page }) => {
  await page.goto("/en/");

  for (const [style, theme, background] of grounds) {
    await page.evaluate(
      ([style, theme]) => {
        localStorage.setItem("style", style);
        localStorage.setItem("theme", theme);
      },
      [style, theme],
    );
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-style", style);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect
      .poll(() =>
        page.locator("html").evaluate((element) => getComputedStyle(element).backgroundColor),
      )
      .toBe(background);
  }
});

test("an unknown saved style falls back to paper", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("style", "coal"));
  await page.goto("/en/");

  await expect(page.locator("html")).toHaveAttribute("data-style", "paper");
  await expect(page.getByTestId("style-toggle")).toHaveText("[paper]");
});

test("task list checkboxes follow the palette on saturated dark grounds", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("style", "cobalt");
    localStorage.setItem("theme", "dark");
  });
  await page.goto("/en/posts/ai-code-review-checklist/");

  const checkbox = page.locator('.prose input[type="checkbox"]').first();
  await expect(checkbox).toBeVisible();
  // Ink border on the cobalt ground, not the near-black native control.
  await expect
    .poll(() => checkbox.evaluate((element) => getComputedStyle(element).borderTopColor))
    .toBe("rgb(246, 242, 228)");
  await expect
    .poll(() => checkbox.evaluate((element) => getComputedStyle(element).backgroundColor))
    .toBe("rgb(29, 59, 196)");
  // The checkbox replaces the bullet.
  await expect
    .poll(() =>
      checkbox.evaluate((element) => getComputedStyle(element.closest("li")!).listStyleType),
    )
    .toBe("none");
});
