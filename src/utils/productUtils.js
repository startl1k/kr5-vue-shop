export const categories = { light: "Освещение", accessories: "Аксессуары" };
export const money = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value);
export const normalize = (value) =>
  String(value).trim().toLocaleLowerCase("ru").replaceAll("ё", "е");
export function filterProducts(
  products,
  { search = "", category = "", sort = "default", available = false } = {},
) {
  const result = products.filter(
    (p) =>
      normalize(p.title).includes(normalize(search)) &&
      (!category || p.category === category) &&
      (!available || p.isAvailable),
  );
  if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") result.sort((a, b) => b.price - a.price);
  if (sort === "title")
    result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  return result;
}
export function totals(items, code = "") {
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const discount =
    normalize(code) === "work10" ? Math.round(subtotal * 0.1) : 0;
  return { subtotal, discount, total: subtotal - discount };
}
