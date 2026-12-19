import { test, expect } from '@playwright/test';

test('новые страницы: изображения, адаптивность и снимки', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const width of [390, 820, 1024, 1440]) {
    await page.setViewportSize({width, height: 900});
    for (const path of ['about', 'contacts', 'catalog/1']) {
      await page.goto(`#/${path}`);
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator('main img').first()).toBeVisible();
      expect(await page.locator('main img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width === 390 || width === 1440) await page.screenshot({path: `test-results/reference-${path.replace('/', '-')}-${width}.png`, fullPage: true});
    }
  }
  expect(errors).toEqual([]);
});

test('старые отзывы перенесены к товарам, безопасно выводятся и удаляются', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('shop-reviews', JSON.stringify([{id: 'legacy-test', product: 'Блокнот', name: 'Тест', rating: 4, text: '<img src=x onerror=alert(1)> Проверка отзыва.'}]));
  });
  await page.goto('#/catalog/2');
  await expect(page.locator('.review-card')).toHaveCount(2);
  await expect(page.locator('.review-card')).toContainText(['<img src=x onerror=alert(1)>', 'Разметка в точку']);
  await expect(page.locator('.review-card img')).toHaveCount(0);
  await page.getByRole('button', {name: 'Удалить отзыв'}).click();
  await expect(page.locator('.review-card')).toHaveCount(1);
});

test('отзывы работают при заблокированном хранилище', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('blocked'); };
    Storage.prototype.setItem = () => { throw new Error('blocked'); };
  });
  await page.goto('#/catalog/1');
  await page.getByLabel('Ваше имя').fill('Тест');
  await page.getByLabel('Отзыв', {exact: true}).fill('Удобно менять направление света при чтении.');
  await page.getByLabel('Согласен сохранить').check();
  await page.getByRole('button', {name: 'Сохранить отзыв'}).click();
  await expect(page.getByText('Отзыв добавлен на эту сессию.')).toBeVisible();
  await expect(page.locator('.review-card')).toHaveCount(2);
});
