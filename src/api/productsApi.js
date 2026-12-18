import { apiBase, usesServer } from "./config";
import { findProductById } from "../utils/coursework";

export async function getProducts({ signal } = {}) {
  const url = usesServer
    ? `${apiBase}/products`
    : `${import.meta.env.BASE_URL}products.json`;
  const response = await fetch(url, { signal });
  if (!response.ok)
    throw new Error("Не удалось загрузить товары. Попробуйте ещё раз.");
  const data = await response.json();
  if (
    !Array.isArray(data) ||
    data.some(
      (p) =>
        !p ||
        !Number.isInteger(p.id) ||
        typeof p.title !== "string" ||
        !Number.isFinite(p.price) ||
        p.price < 0 ||
        typeof p.isAvailable !== "boolean" ||
        typeof p.category !== "string" ||
        !Number.isFinite(p.rating) ||
        p.rating < 0 ||
        p.rating > 5 ||
        !Number.isFinite(p.discountPercent) ||
        p.discountPercent < 0 ||
        p.discountPercent > 100,
    )
  )
    throw new Error("Некорректный формат каталога.");
  return data;
}
export async function getProductById(productId, options) {
  if (usesServer) {
    const response = await fetch(
      `${apiBase}/products/${encodeURIComponent(productId)}`,
      options,
    );
    if (response.status === 404) return null;
    if (!response.ok)
      throw new Error("Не удалось загрузить товар. Попробуйте ещё раз.");
    return response.json();
  }
  return findProductById(await getProducts(options), productId) ?? null;
}
