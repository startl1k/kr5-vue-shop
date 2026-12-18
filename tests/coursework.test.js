import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import * as f from "../src/utils/coursework.js";
import { totals, productPrice } from "../src/utils/productUtils.js";
import { validateForm } from "../src/utils/formValidation.js";
const products = JSON.parse(
  await readFile(new URL("../public/products.json", import.meta.url)),
);
test("КР4: 12 товаров, обязательные поля и допустимые значения", () => {
  assert.equal(products.length, 12);
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const p of products) {
    assert.ok(Number.isInteger(p.id));
    assert.equal(typeof p.title, "string");
    assert.equal(typeof p.category, "string");
    assert.ok(Number.isFinite(p.price) && p.price >= 0);
    assert.ok(
      Number.isFinite(p.discountPercent) &&
        p.discountPercent >= 0 &&
        p.discountPercent <= 100,
    );
    assert.ok(Number.isFinite(p.rating) && p.rating >= 0 && p.rating <= 5);
    assert.equal(typeof p.isAvailable, "boolean");
  }
});
test("КР4: все пять функций практики 15", () => {
  assert.match(f.formatPrice(2241), /2\s241/);
  assert.equal(f.calculateDiscount(2490, 10), 249);
  assert.equal(f.calculateFinalPrice(2490, 10), 2241);
  assert.equal(f.calculateFinalPrice(100), 100);
  assert.equal(f.calculateFinalPrice(100, 100), 0);
  assert.equal(f.calculateDiscount(99.99, 15), 15);
  assert.equal(f.getProductStatus(products[0]), "В наличии");
  assert.equal(f.getProductStatus(products[3]), "Нет в наличии");
  assert.ok(f.createProductSummary(products[0]).includes("Настольная лампа"));
  assert.equal(productPrice(products[0]), 2241);
});
test("КР4: функции массивов и неизменность входа", () => {
  const before = structuredClone(products);
  assert.deepEqual(
    f.getProductTitles(products),
    products.map((p) => p.title),
  );
  assert.equal(f.getAvailableProducts(products).length, 11);
  assert.equal(f.searchProducts(products, " ЛАМПА ").length, 2);
  assert.equal(f.filterProductsByCategory(products, "light").length, 2);
  assert.equal(f.filterProductsByCategory(products).length, 12);
  assert.notEqual(f.filterProductsByCategory(products), products);
  assert.equal(f.sortProductsByPrice(products)[0].id, 2);
  assert.equal(f.sortProductsByPrice(products, "desc")[0].id, 4);
  assert.equal(f.findProductById(products, "1"), products[0]);
  assert.equal(f.findProductById(products, 999), undefined);
  assert.equal(
    f.calculateTotalPrice(products),
    products.reduce((sum, p) => sum + p.price, 0),
  );
  assert.equal(f.countAvailableProducts(products), 11);
  assert.equal(
    f.calculateAveragePrice(products),
    f.calculateTotalPrice(products) / 12,
  );
  assert.deepEqual(f.getPreparedProducts(products, "light", "лампа"), [
    products[0],
  ]);
  const examples = f.getCollectionExamples(products);
  assert.deepEqual(examples.titlesWithFor, f.getProductTitles(products));
  assert.equal(examples.summariesWithForOf.length, 12);
  assert.equal(examples.statusesWithForEach.length, 12);
  assert.deepEqual(products, before);
});
test("КР4: пустые массивы", () => {
  assert.equal(f.calculateAveragePrice([]), 0);
  assert.equal(f.calculateTotalPrice([]), 0);
  assert.equal(f.countAvailableProducts([]), 0);
  assert.deepEqual(f.getPreparedProducts([]), []);
});
test("КР4: оба промокода, итог и адрес доставки", () => {
  const items = [{ product: products[0], quantity: 2 }];
  assert.deepEqual(totals(items, " WELCOME10 "), {
    subtotal: 4482,
    discount: 448.2,
    total: 4033.8,
  });
  assert.deepEqual(totals(items, "WORK10"), totals(items, "WELCOME10"));
  const form = {
    name: "Тест",
    email: "test@example.com",
    phone: "+79991234567",
    productId: "cart",
    comment: "",
    agreement: true,
  };
  assert.ok(validateForm(form).address);
  assert.deepEqual(
    validateForm({ ...form, address: "Учебная улица, дом 10" }),
    {},
  );
});
