import test from "node:test";
import assert from "node:assert/strict";
import { validateForm, validateProfile } from "../src/utils/formValidation.js";
const profile = {
  name: "Тестовый Пользователь",
  email: "demo@example.com",
  city: "",
  consent: true,
};
const order = {
  ...profile,
  phone: "+7 (999) 123-45-67",
  productId: "question",
  address: "",
  comment: "",
  agreement: true,
};
test("profile: valid, optional city, Unicode names and invalid fields", () => {
  assert.deepEqual(validateProfile(profile), {});
  assert.deepEqual(
    validateProfile({
      ...profile,
      name: "Анна-Мария",
      city: "Санкт-Петербург",
    }),
    {},
  );
  for (const [key, value] of [
    ["name", "  "],
    ["name", "1234"],
    ["name", "<test>"],
    ["name", "А".repeat(81)],
    ["email", "bad@"],
    ["email", "a".repeat(151) + "@example.com"],
    ["city", "123"],
    ["city", "М"],
    ["city", "<>"],
    ["consent", false],
  ]) {
    assert.ok(validateProfile({ ...profile, [key]: value })[key], key);
  }
});
test("order: contact rules, phone and conditional address", () => {
  assert.deepEqual(validateForm(order), {});
  for (const phone of ["123", "+7+9991234567", "7999abc4567", "69991234567"])
    assert.ok(validateForm({ ...order, phone }).phone);
  assert.ok(validateForm({ ...order, name: "1234" }).name);
  assert.ok(validateForm({ ...order, productId: "cart" }).address);
  assert.deepEqual(
    validateForm({
      ...order,
      productId: "cart",
      address: "Учебный адрес, дом 1",
    }),
    {},
  );
  assert.ok(validateForm({ ...order, agreement: false }).agreement);
  assert.ok(validateForm({ ...order, comment: "x".repeat(1001) }).comment);
});
