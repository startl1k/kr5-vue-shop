import { test, expect } from "@playwright/test";

test("КР4: вывод функций Vue, модальное окно и контакты", async ({ page }) => {
  await page.goto("#/catalog");
  await expect(page.getByTestId("collection-summary")).toContainText(
    "Всего товаров: 12. В наличии: 11.",
  );
  await page.getByText("Как подготовлены данные коллекции").click();
  await expect(page.locator(".coursework-output")).toContainText(
    "Обход forEach",
  );
  await page
    .getByRole("button", { name: "О проекте и безопасном выводе" })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.goto("#/contacts");
  await expect(page.locator("h1")).toHaveText("Давайте будем на связи.");
});

test("КР4: скидки, сохранение промокода, итог и оформление корзины", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("#/catalog/1");
  await expect(page.locator(".detail-price")).toContainText(
    "2 241".replace(" ", "\u00a0"),
  );
  await page.getByRole("button", { name: "В корзину +" }).click();
  await page.goto("#/cart");
  await page.getByRole("button", { name: "Увеличить количество:" }).click();
  await page.getByLabel("Промокод").fill("WELCOME10");
  await page.getByRole("button", { name: "Применить" }).click();
  await page.reload();
  await expect(page.locator(".summary strong")).toContainText("4\u00a0033,8");
  await page.getByRole("link", { name: "Подготовить заявку" }).click();
  await expect(page.getByRole("region", { name: "Итог заказа" })).toContainText(
    "4\u00a0033,8",
  );
  await page.getByRole("button", { name: "Подготовить заявку" }).click();
  await expect(
    page.getByText("Введите адрес доставки: от 5 до 300 символов."),
  ).toBeVisible();
  await page
    .getByLabel("Имя *", { exact: true })
    .fill("<img src=x onerror=alert(1)>");
  await expect(page.locator("#name-error")).toBeVisible();
  await page.getByLabel("Имя *", { exact: true }).fill("Тестовый Пользователь");
  await page.getByLabel("E-mail *").fill("test@example.com");
  await page.getByLabel("Телефон *").fill("+79991234567");
  await page.getByLabel("Адрес доставки *").fill("Учебная улица, дом 10");
  await page.getByLabel("Согласен на обработку").check();
  await page.getByRole("button", { name: "Подготовить заявку" }).click();
  await expect(page.getByText(/успешно подготовлена/)).toBeVisible();
  expect(
    await page.evaluate(() => JSON.stringify({ ...localStorage })),
  ).not.toContain("test@example.com");
  await page.goto("#/cart");
  await expect(
    page.getByRole("heading", { name: "В корзине пока пусто" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("КР4: повреждённое и недоступное хранилище, очистка корзины", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("shop-cart", '[null,{"id":1,"quantity":-1}]');
    localStorage.setItem("shop-promo", "{}");
  });
  await page.goto("#/catalog");
  await expect(page.locator(".product-card")).toHaveCount(12);
  await page
    .locator(".product-card")
    .first()
    .getByRole("button", { name: "В корзину +" })
    .click();
  await page.goto("#/cart");
  await page.getByRole("button", { name: "Очистить корзину" }).click();
  await expect(
    page.getByRole("heading", { name: "В корзине пока пусто" }),
  ).toBeVisible();
});

test("КР4: заблокированный localStorage не мешает работе Vue", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
  });
  await page.goto("#/catalog");
  await expect(page.locator(".product-card")).toHaveCount(12);
  await page
    .locator(".product-card")
    .first()
    .getByRole("button", { name: "В корзину +" })
    .click();
  await page.goto("#/cart");
  await expect(page.locator(".cart-item")).toHaveCount(1);
});
