import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  filterProducts,
  totals,
  normalize,
} from "../src/utils/productUtils.js";
import { validateForm } from "../src/utils/formValidation.js";
import { readStorage, writeStorage } from "../src/utils/storage.js";
const products = JSON.parse(
  await readFile(new URL("../public/products.json", import.meta.url)),
);
const valid = {
  name: "Тест",
  email: "test@example.com",
  phone: "+7 (999) 123-45-67",
  productId: "1",
  comment: "",
  agreement: true,
};
test("данные: уникальные ID, товар 1 есть, 999 нет", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  assert.ok(products.some((p) => p.id === 1));
  assert.ok(!products.some((p) => p.id === 999));
});
test("поиск без регистра и различия е/ё", () => {
  assert.equal(filterProducts(products, { search: "  ЛАМПА " }).length, 2);
  assert.equal(normalize(" Ёлка "), "елка");
});
test("категория, наличие и поиск работают вместе", () => {
  assert.equal(
    filterProducts(products, {
      category: "light",
      available: true,
      search: "лампа",
    }).length,
    1,
  );
  assert.equal(
    filterProducts(products, { search: "неттакоготовара" }).length,
    0,
  );
  assert.equal(filterProducts([], {}).length, 0);
});
test("сортировка не изменяет оригинал", () => {
  const ids = products.map((p) => p.id);
  assert.equal(filterProducts(products, { sort: "price-asc" })[0].price, 590);
  assert.equal(filterProducts(products, { sort: "price-desc" })[0].price, 3190);
  assert.deepEqual(
    products.map((p) => p.id),
    ids,
  );
});
test("сумма, скидка и пустая корзина", () => {
  assert.deepEqual(
    totals([{ product: products[0], quantity: 2 }], " WORK10 "),
    { subtotal: 4482, discount: 448.2, total: 4033.8 },
  );
  assert.deepEqual(totals([]), { subtotal: 0, discount: 0, total: 0 });
  assert.equal(
    totals([{ product: products[0], quantity: 1 }], "bad").discount,
    0,
  );
});
test("валидация: валидная и пустая форма", () => {
  assert.deepEqual(validateForm(valid), {});
  assert.equal(
    Object.keys(
      validateForm({
        name: "",
        email: "",
        phone: "",
        productId: "",
        comment: "",
        agreement: false,
      }),
    ).length,
    5,
  );
});
test("валидация: e-mail, телефон, длина и согласие", () => {
  for (const email of ["a@", "a b@c.ru", "x"])
    assert.ok(validateForm({ ...valid, email }).email);
  for (const phone of ["123", "+7abc9991234567", "+19991234567"])
    assert.ok(validateForm({ ...valid, phone }).phone);
  assert.ok(validateForm({ ...valid, comment: "x".repeat(1001) }).comment);
  assert.ok(validateForm({ ...valid, agreement: false }).agreement);
});
test("недоступное хранилище не ломает приложение", () => {
  assert.deepEqual(readStorage("key", []), []);
  assert.equal(writeStorage("key", {}), false);
});
