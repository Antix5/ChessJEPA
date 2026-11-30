import { test, expect } from "@playwright/test";
import { Chess } from "chess.js";
import { readFileSync } from "node:fs";
test("journal has three readable episodes and a narrow layout", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "What does a chess model learn?" }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/home.png", fullPage: true });
  for (let i = 1; i <= 3; i++) {
    await page.goto(`/episode-${i}.html`);
    await expect(page.locator("article, main.article")).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/play.html");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
});
test("model loads, plays, resets, undoes, and validates positions", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/play.html");
  await expect(page.locator("#status")).toHaveText("White to move.", {
    timeout: 120000,
  });
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();
  await expect(page.locator("#moves")).toContainText("e4");
  await expect(page.locator("#status")).toHaveText("White to move.", {
    timeout: 120000,
  });
  expect(
    (await page.locator("#moves").textContent()).split(" ").length,
  ).toBeGreaterThan(2);
  await page.locator("#undo").click();
  await expect(page.locator("#moves")).toHaveText("—");
  await page.locator("#fen").fill("bad fen");
  await page.locator("#load").click();
  await expect(page.locator("#error")).toContainText("invalid");
  await page.locator("#new").click();
  await expect(page.locator("#error")).toHaveText("");
  await page.locator("#fen").fill("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1");
  await page.locator("#load").click();
  await expect(page.locator("#status")).toHaveText("Checkmate. White wins.");
  await page.locator("#fen").fill("7k/P7/8/8/8/8/7p/4K3 w - - 0 1");
  await page.locator("#load").click();
  await page.locator("#promotion").selectOption("n");
  await page.locator('[data-square="a7"]').click();
  await page.locator('[data-square="a8"]').click();
  await expect(page.locator("#moves")).toContainText("a8=N");
  await expect(page.locator("#status")).not.toContainText("thinking", {
    timeout: 120000,
  });
  await page.screenshot({ path: "test-results/game.png", fullPage: true });
  expect(errors).toEqual([]);
});
test("browser outputs match frozen PyTorch fixtures", async ({ page }) => {
  // A source-serving dev server allows importing the exact module under test.
  await page.goto("http://127.0.0.1:5173/play.html");
  await expect(page.locator("#status")).toHaveText("White to move.", {
    timeout: 120000,
  });
  await page.waitForLoadState("networkidle");
  const fixtures = JSON.parse(
    readFileSync("evidence/browser-parity.json", "utf8"),
  ).map((fixture) => ({
    ...fixture,
    fens: fixture.moves.map((move) => {
      const b = new Chess(fixture.fen);
      b.move({
        from: move.slice(0, 2),
        to: move.slice(2, 4),
        promotion: move[4],
      });
      return b.fen();
    }),
  }));
  const result = await page.evaluate(async (fixtures) => {
    const { scoreFens } = await import("/demo/inference.js");
    let maximum = 0;
    for (const fixture of fixtures) {
      const scores = await scoreFens(fixture.fens);
      scores.forEach((row, i) =>
        row.forEach(
          (v, j) =>
            (maximum = Math.max(maximum, Math.abs(v - fixture.scores[i][j]))),
        ),
      );
    }
    return maximum;
  }, fixtures);
  expect(result).toBeLessThan(0.002);
});
