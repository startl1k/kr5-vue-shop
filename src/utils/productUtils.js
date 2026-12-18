import {
  calculateFinalPrice,
  calculateDiscount,
  searchProducts,
  filterProductsByCategory,
  sortProductsByPrice,
} from "./coursework.js";
export * from "./coursework.js";
export const productPrice = (product) =>
  calculateFinalPrice(product.price, product.discountPercent);
export const isPromoCode = (code) =>
  ["work10", "welcome10"].includes(normalize(code));
export const categories = {
  light: "Освещение",
  accessories: "Аксессуары",
  stationery: "Канцелярия",
  decor: "Декор",
};
export const money = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2,
  }).format(value);
export const normalize = (value) =>
  String(value).trim().toLocaleLowerCase("ru").replaceAll("ё", "е");
export function filterProducts(
  products,
  {
    search = "",
    category = "",
    sort = "default",
    available = false,
    minPrice = "",
    maxPrice = "",
  } = {},
) {
  let result = searchProducts(
    filterProductsByCategory(products, category),
    search,
  ).filter(
    (p) =>
      (!available || p.isAvailable) &&
      (minPrice === "" || p.price >= Number(minPrice)) &&
      (maxPrice === "" || p.price <= Number(maxPrice)),
  );
  if (sort === "price-asc") result = sortProductsByPrice(result);
  if (sort === "price-desc") result = sortProductsByPrice(result, "desc");
  if (sort === "title")
    result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  return result;
}
export function totals(items, code = "") {
  const subtotal = items.reduce(
    (sum, item) => sum + productPrice(item.product) * item.quantity,
    0,
  );
  const discount = isPromoCode(code) ? calculateDiscount(subtotal, 10) : 0;
  return {
    subtotal,
    discount,
    total: Math.round((subtotal - discount) * 100) / 100,
  };
}
