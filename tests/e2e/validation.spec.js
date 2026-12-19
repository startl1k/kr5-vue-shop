import { test, expect } from "@playwright/test";

test("профиль: ошибки рядом с полями, исправление и запрет сохранения", async ({
  page,
}) => {
  await page.goto("#/account");
  await expect(page.locator(".field-error")).toHaveCount(0);
  await page.getByLabel("Имя", { exact: true }).fill("1234");
  await page.getByLabel("E-mail", { exact: true }).click();
  await expect(page.locator("#name-error")).toBeVisible();
  await page.getByLabel("Имя", { exact: true }).fill("Демо Пользователь");
  await expect(page.locator("#name-error")).toHaveCount(0);
  await page.getByRole("button", { name: "Сохранить профиль" }).click();
  await expect(page.locator("#email-error")).toBeVisible();
  await expect(page.locator("#consent-error")).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("shop-profile")),
  ).toBeNull();
  await page.getByLabel("E-mail", { exact: true }).fill("demo@example.com");
  await page.getByLabel("Город").fill("123");
  await page.getByLabel("Разрешаю сохранить").check();
  await expect(page.locator("#city-error")).toBeVisible();
  await page.getByLabel("Город").fill("Москва");
  await expect(page.locator(".field-error")).toHaveCount(0);
  await page.getByRole("button", { name: "Сохранить профиль" }).click();
  await expect(
    page.getByText("Профиль сохранён на этом устройстве."),
  ).toBeVisible();
});

test("заявка: проверка при вводе и сброс ошибок после успеха", async ({
  page,
}) => {
  await page.goto("#/order");
  await expect(page.locator(".field-error")).toHaveCount(0);
  await page.getByRole("button", { name: "Подготовить заявку" }).click();
  await expect(page.locator("#name-error")).toBeVisible();
  await expect(page.locator("#email-error")).toBeVisible();
  await expect(page.locator("#phone-error")).toBeVisible();
  await expect(page.locator("#product-error")).toBeVisible();
  await expect(page.locator("#agreement-error")).toBeVisible();
  await page.getByLabel("Имя *", { exact: true }).fill("Демо Пользователь");
  await page.getByLabel("E-mail *", { exact: true }).fill("bad@");
  await expect(page.locator("#email")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("E-mail *", { exact: true }).fill("demo@example.com");
  await page.getByLabel("Телефон *").fill("+7+9991234567");
  await expect(page.locator("#phone-error")).toBeVisible();
  await page.getByLabel("Телефон *").fill("+7 (999) 123-45-67");
  await page.getByLabel("Товар или тема заявки").selectOption("question");
  await page.getByLabel("Согласен на обработку").check();
  await expect(page.locator(".field-error")).toHaveCount(0);
  await page.getByRole("button", { name: "Подготовить заявку" }).click();
  await expect(page.getByText(/Заявка .+ успешно подготовлена/)).toBeVisible();
  await expect(page.locator(".field-error")).toHaveCount(0);
});
