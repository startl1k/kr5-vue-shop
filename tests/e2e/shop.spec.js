import { test, expect } from "@playwright/test";
test("обязательные маршруты, изображения и чистая консоль", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) errors.push(m.text());
  });
  for (const [route, title] of [
    ["/", "Хорошие идеи"],
    ["/catalog", "Для вашего рабочего места"],
    ["/catalog/1", "Настольная лампа"],
    ["/catalog/999", "Товар не найден"],
    ["/order", "Давайте начнём"],
    ["/cart", "Всё нужное"],
    ["/unknown-page", "Кажется, здесь"],
  ]) {
    await page.goto(`#${route}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(title);
    await expect(page.getByText("Загружаем товары…")).toHaveCount(0);
    expect(
      await page
        .locator("img")
        .evaluateAll((images) =>
          images.every((i) => i.complete && i.naturalWidth > 0),
        ),
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});
test("каталог: поиск, фильтр, сортировка, пустая выдача и пагинация", async ({
  page,
}) => {
  await page.goto("#/catalog");
  await expect(page.locator(".product-card")).toHaveCount(3);
  await page.getByRole("button", { name: "2", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(3);
  await page.getByLabel("Поиск по названию").fill("лампа");
  await expect(page.locator(".product-card")).toHaveCount(2);
  await page.getByLabel("Только в наличии").check();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Сбросить" }).click();
  await page
    .getByLabel("Категория", { exact: true })
    .selectOption("accessories");
  await page.getByLabel("Сортировка").selectOption("price-asc");
  await expect(
    page.locator(".product-card").first().getByRole("heading"),
  ).toHaveText("Блокнот");
  await page.getByLabel("Поиск по названию").fill("несуществующий");
  await expect(
    page.getByRole("heading", { name: "Ничего не найдено" }),
  ).toBeVisible();
});
test("корзина, промокод, избранное, сохранение и удаление", async ({
  page,
}) => {
  await page.goto("#/catalog/1");
  await page.getByRole("button", { name: "В корзину +" }).click();
  await page.getByRole("button", { name: "♡ В избранное" }).click();
  await page.goto("#/cart");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Настольная лампа" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Увеличить количество:" }).click();
  await page.getByLabel("Промокод").fill("WORK10");
  await page.getByRole("button", { name: "Применить" }).click();
  await expect(page.locator(".summary strong")).toContainText("4 482");
  await page.getByRole("link", { name: "Подготовить заявку" }).click();
  await expect(page.getByLabel("Товар или тема")).toHaveValue("cart");
  await page.goto("#/favorites");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.goto("#/cart");
  await page.getByRole("button", { name: "Удалить" }).click();
  await expect(
    page.getByRole("heading", { name: "В корзине пока пусто" }),
  ).toBeVisible();
});
test("форма: ошибки, черновик и успешная имитация", async ({ page }) => {
  await page.goto("#/order");
  const submit = page.getByRole("button", { name: "Подготовить заявку" });
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(page.locator(".field-error")).toHaveCount(6);
  await page.getByLabel("Имя *", { exact: true }).fill("Тест");
  await page.getByLabel("E-mail *").fill("непочта");
  await page.getByLabel("Телефон *").fill("123");
  await submit.click();
  await expect(page.getByText("Введите корректный e-mail.")).toBeVisible();
  await page.getByLabel("E-mail *").fill("test@example.com");
  await page.getByLabel("Телефон *").fill("+7 999 123-45-67");
  await page.getByLabel("Товар или тема").selectOption("1");
  await page.getByLabel("Сохранять черновик").check();
  await page.reload();
  await expect(page.getByLabel("Имя *", { exact: true })).toHaveValue("Тест");
  await expect(page.getByLabel("Согласен на обработку")).not.toBeChecked();
  await page.getByLabel("Согласен на обработку").check();
  await submit.click();
  await expect(page.getByText(/успешно подготовлена/)).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("shop-draft")),
  ).toBeNull();
  await expect(page.getByLabel("Имя *", { exact: true })).toHaveValue("");
});
test("ошибка загрузки и повторная попытка", async ({ page }) => {
  await page.route("**/products.json", (route) =>
    route.fulfill({ status: 500, body: "{}" }),
  );
  await page.goto("#/catalog");
  await expect(page.getByRole("alert")).toContainText("Не удалось загрузить");
  await page.unroute("**/products.json");
  await page.getByRole("button", { name: "Повторить загрузку" }).click();
  await expect(page.locator(".product-card")).toHaveCount(3);
});
test("пустые данные и повреждённое хранилище", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("shop-cart", "{broken");
    localStorage.setItem("shop-favorites", "{}");
  });
  await page.route("**/products.json", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.goto("#/catalog");
  await expect(
    page.getByRole("heading", { name: "Ничего не найдено" }),
  ).toBeVisible();
});
test("мобильная версия, тёмная тема и снимок главной", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("#/");
  await expect(page.locator(".product-card")).toHaveCount(3);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Тёмная тема" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Светлая тема" }).click();
  await page.screenshot({
    path: "test-results/home-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: "test-results/home-desktop.png",
    fullPage: true,
  });
});
