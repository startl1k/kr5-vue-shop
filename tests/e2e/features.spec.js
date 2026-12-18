import { test, expect } from '@playwright/test';

test('новые страницы, профиль и локальное сохранение', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  for (const path of ['/about', '/services', '/faq', '/reviews', '/account']) {
    await page.goto(`#${path}`);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('.site-footer')).toContainText('Все права защищены');
  }
  await page.getByLabel('Имя', { exact: true }).fill('Тестовый профиль');
  await page.getByLabel('E-mail', { exact: true }).fill('test@example.com');
  await page.getByLabel('Город').fill('Москва');
  await page.getByLabel('Разрешаю сохранить').check();
  await page.getByRole('button', { name: 'Сохранить профиль' }).click();
  await page.reload();
  await expect(page.locator('main h1')).toContainText('Тестовый профиль');
  await page.getByRole('button', { name: 'Удалить мои данные' }).click();
  await page.reload();
  await expect(page.locator('main h1')).toContainText('Здесь всё ваше');
  expect(errors).toEqual([]);
});

test('FAQ: поиск и раскрытие ответа', async ({ page }) => {
  await page.goto('#/faq');
  await page.getByLabel('Поиск по вопросам').fill('промокод');
  await expect(page.locator('.faq-item')).toHaveCount(1);
  await page.locator('.faq-item summary').filter({ hasText: 'Есть ли промокод?' }).click();
  await expect(page.locator('.faq-item[open]')).toContainText('WORK10');
  await page.getByLabel('Поиск по вопросам').fill('абракадабра');
  await expect(page.getByText('Таких вопросов пока нет.')).toBeVisible();
});

test('отзыв: создание, сохранение и удаление', async ({ page }) => {
  await page.goto('#/reviews');
  await page.getByLabel('Ваше имя').fill('Тест');
  await page.getByLabel('Товар', { exact: true }).fill('Блокнот');
  await page.getByLabel('Ваша оценка').selectOption('4');
  await page.getByLabel('Отзыв', { exact: true }).fill('Очень приятная бумага и удобный формат блокнота.');
  await page.getByLabel('Согласен сохранить').check();
  await page.getByRole('button', { name: 'Сохранить отзыв' }).click();
  await expect(page.getByText('Ваш локальный отзыв')).toBeVisible();
  await page.reload();
  await expect(page.locator('.review-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'Удалить отзыв' }).click();
  await expect(page.locator('.review-card')).toHaveCount(3);
});

test('цены, закрепление и длина каталога на компьютере', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('#/catalog');
  await expect(page.locator('.product-card')).toHaveCount(12);
  const gridHeight = await page.locator('.product-grid').evaluate(el => el.getBoundingClientRect().height);
  expect(gridHeight).toBeGreaterThan(2400);
  await page.getByLabel('От', { exact: true }).fill('2000');
  await page.getByLabel('До', { exact: true }).fill('2600');
  await expect(page.locator('.product-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Сбросить' }).click();
  await page.evaluate(() => scrollTo(0, 1000));
  expect(await page.locator('.header').evaluate(el => Math.round(el.getBoundingClientRect().top))).toBe(0);
  expect(await page.locator('.catalog-sidebar').evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(90);
  await page.screenshot({ path: 'test-results/catalog-desktop.png', fullPage: true });
});

test('новые страницы на телефоне и мобильное меню', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/catalog', '/reviews', '/faq', '/about', '/services', '/account']) {
    await page.goto(`#${path}`);
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.getByRole('button', { name: 'Открыть меню' }).click();
  await page.locator('#main-nav').getByRole('link', { name: 'Отзывы' }).click();
  await expect(page.locator('main h1')).toContainText('У вещей есть истории');
  await expect(page.getByRole('button', { name: 'Открыть меню' })).toHaveAttribute('aria-expanded', 'false');
});
