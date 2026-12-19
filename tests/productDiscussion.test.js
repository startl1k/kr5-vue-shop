import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  getProductDiscussion,
  normalizeReviews,
} from "../src/utils/productDiscussion.js";
const products = JSON.parse(
  readFileSync(new URL("../public/products.json", import.meta.url)),
);

test("each product has its own reviews and factual questions", () => {
  for (const product of products) {
    const discussion = getProductDiscussion(product);
    assert.equal(discussion.reviews.length, 1);
    assert.equal(discussion.reviews[0].productId, product.id);
    assert.equal(discussion.reviews[0].demo, true);
    assert.equal(discussion.questions.length, 2);
    assert.ok(discussion.questions[1][1].includes(product.feature));
  }
  assert.notDeepEqual(
    getProductDiscussion(products[0]),
    getProductDiscussion(products[1]),
  );
});

test("invalid stored reviews do not enter the product feed", () => {
  const valid = {
    id: "one",
    productId: 2,
    name: "Тест",
    text: "Подробный отзыв о выбранном товаре.",
    rating: 4,
  };
  assert.deepEqual(normalizeReviews(null), []);
  assert.deepEqual(normalizeReviews({}), []);
  assert.deepEqual(
    normalizeReviews([
      null,
      false,
      {},
      { ...valid, rating: 99 },
      { ...valid, rating: "4" },
      { ...valid, productId: "2" },
      { ...valid, text: "коротко" },
      valid,
    ]),
    [valid],
  );
  assert.equal(
    normalizeReviews(Array.from({ length: 100 }, () => valid)).length,
    50,
  );
  assert.equal(normalizeReviews([{ ...valid, demo: true }])[0].demo, undefined);
});
