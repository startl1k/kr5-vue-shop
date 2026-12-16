// Учебная имитация: персональные данные не передаются в сеть.
export async function submitOrder(payload) {
  await new Promise((resolve) => setTimeout(resolve, 650));
  if (!payload.productId) throw new Error("Не выбрана тема заявки.");
  return { id: `DEMO-${Date.now()}` };
}
