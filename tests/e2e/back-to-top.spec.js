import { test, expect } from "@playwright/test";

for (const reducedMotion of ["no-preference", "reduce"]) {
  test(`кнопка наверх: ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("#/catalog");
    await expect(page.locator(".product-card")).toHaveCount(12);
    const button = page.getByRole("button", { name: "Вернуться наверх" });
    await expect(button).toHaveCount(0);
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));
    await expect(button).toBeVisible();
    await expect(button).toBeInViewport();
    await button.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(button).toHaveCount(0);
  });
}
