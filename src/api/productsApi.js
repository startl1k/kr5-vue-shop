export async function getProducts({ signal } = {}) {
  const response = await fetch(`${import.meta.env.BASE_URL}products.json`, {
    signal,
  });
  if (!response.ok)
    throw new Error("Не удалось загрузить товары. Попробуйте ещё раз.");
  const data = await response.json();
  if (
    !Array.isArray(data) ||
    data.some(
      (p) =>
        !Number.isInteger(p.id) ||
        typeof p.title !== "string" ||
        !Number.isFinite(p.price) ||
        p.price < 0 ||
        typeof p.isAvailable !== "boolean",
    )
  )
    throw new Error("Некорректный формат каталога.");
  return data;
}
export async function getProductById(productId, options) {
  return (
    (await getProducts(options)).find(
      (p) => String(p.id) === String(productId),
    ) ?? null
  );
}
