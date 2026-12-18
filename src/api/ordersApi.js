import { apiBase, usesServer } from "./config";

export async function submitOrder(payload) {
  if (!usesServer) {
    // Автономный режим не передаёт контакты в сеть.
    await new Promise((resolve) => setTimeout(resolve, 650));
    if (!payload.productId) throw new Error("Не выбрана тема заявки.");
    return { id: `DEMO-${Date.now()}` };
  }
  const response = await fetch(`${apiBase}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || "Не удалось отправить заявку.");
    error.fields = data.fields;
    throw error;
  }
  return data;
}
