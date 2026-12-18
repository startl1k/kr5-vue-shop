// Чистые функции практик 15–16. Денежные расчёты округляются до копеек.
const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
export function formatPrice(price) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2,
  }).format(price);
}
export function calculateDiscount(price, percent = 0) {
  return roundMoney((price * percent) / 100);
}
export function calculateFinalPrice(price, percent = 0) {
  return roundMoney(price - calculateDiscount(price, percent));
}
export function getProductStatus(product) {
  return product.isAvailable ? "В наличии" : "Нет в наличии";
}
export function createProductSummary(product) {
  return `${product.title}: ${formatPrice(calculateFinalPrice(product.price, product.discountPercent))}. Статус: ${getProductStatus(product)}.`;
}
export function getProductTitles(products) {
  return products.map((product) => product.title);
}
export function getAvailableProducts(products) {
  return products.filter((product) => product.isAvailable);
}
export function searchProducts(products, query = "") {
  const normalize = (value) =>
    String(value).trim().toLocaleLowerCase("ru").replaceAll("ё", "е");
  return products.filter((product) =>
    normalize(product.title).includes(normalize(query)),
  );
}
export function filterProductsByCategory(products, category = "all") {
  return !category || category === "all"
    ? [...products]
    : products.filter((product) => product.category === category);
}
export function sortProductsByPrice(products, direction = "asc") {
  return [...products].sort(
    (a, b) => (a.price - b.price) * (direction === "desc" ? -1 : 1),
  );
}
export function findProductById(products, id) {
  return products.find((product) => String(product.id) === String(id));
}
export function calculateTotalPrice(products) {
  return roundMoney(products.reduce((sum, product) => sum + product.price, 0));
}
export function countAvailableProducts(products) {
  return getAvailableProducts(products).length;
}
export function calculateAveragePrice(products) {
  return products.length ? calculateTotalPrice(products) / products.length : 0;
}
export function getPreparedProducts(products, category = "all", query = "") {
  return sortProductsByPrice(
    searchProducts(
      filterProductsByCategory(getAvailableProducts(products), category),
      query,
    ),
  );
}
// Учебные варианты обхода коллекции, используемые в Vue-компоненте.
export function getCollectionExamples(products) {
  const titlesWithFor = [];
  for (let index = 0; index < products.length; index += 1)
    titlesWithFor.push(products[index].title);
  const summariesWithForOf = [];
  for (const product of products)
    summariesWithForOf.push(createProductSummary(product));
  const statusesWithForEach = [];
  products.forEach((product) =>
    statusesWithForEach.push(`${product.title} — ${getProductStatus(product)}`),
  );
  return { titlesWithFor, summariesWithForOf, statusesWithForEach };
}
