import { ref, computed, watch } from "vue";
import { readStorage, writeStorage } from "../utils/storage";
const rawCart = readStorage("shop-cart", []);
const cart = ref(
  Array.isArray(rawCart)
    ? rawCart
        .filter(
          (x) =>
            x &&
            Number.isInteger(x.id) &&
            Number.isInteger(x.quantity) &&
            x.quantity > 0 &&
            x.quantity <= 99,
        )
        .filter((x, i, all) => all.findIndex((y) => y.id === x.id) === i)
    : [],
);
const rawFavorites = readStorage("shop-favorites", []);
const favorites = ref(
  Array.isArray(rawFavorites)
    ? [...new Set(rawFavorites.filter(Number.isInteger))]
    : [],
);
const promo = ref(readStorage("shop-promo", ""));
if (!["WORK10", "WELCOME10"].includes(promo.value)) promo.value = "";
const theme = ref(
  readStorage("shop-theme", "light") === "dark" ? "dark" : "light",
);
export const storageWarning = ref("");
for (const [key, state] of [
  ["shop-cart", cart],
  ["shop-favorites", favorites],
  ["shop-theme", theme],
  ["shop-promo", promo],
])
  watch(
    state,
    (value) => {
      if (!writeStorage(key, value))
        storageWarning.value =
          "Хранилище недоступно. Изменения сохранятся только до перезагрузки.";
    },
    { deep: true },
  );
export function useShop() {
  function add(product) {
    if (!product.isAvailable) return;
    const item = cart.value.find((x) => x.id === product.id);
    if (item) item.quantity = Math.min(99, item.quantity + 1);
    else cart.value.push({ id: product.id, quantity: 1 });
  }
  function setQuantity(id, quantity) {
    const item = cart.value.find((x) => x.id === id);
    if (item)
      item.quantity = Math.max(
        1,
        Math.min(99, Math.trunc(Number(quantity)) || 1),
      );
  }
  function remove(id) {
    cart.value = cart.value.filter((x) => x.id !== id);
  }
  function toggleFavorite(id) {
    favorites.value = favorites.value.includes(id)
      ? favorites.value.filter((x) => x !== id)
      : [...favorites.value, id];
  }
  return {
    cart,
    promo,
    clearCart: () => {
      cart.value = [];
      promo.value = "";
    },
    favorites,
    theme,
    add,
    remove,
    setQuantity,
    toggleFavorite,
    count: computed(() => cart.value.reduce((s, x) => s + x.quantity, 0)),
  };
}
