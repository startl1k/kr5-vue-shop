<script setup>
import { ref, computed } from "vue";
import { useShop } from "../stores/shop";
import { useProducts } from "../composables/useProducts";
import {
  money,
  totals,
  normalize,
  productPrice,
  isPromoCode,
} from "../utils/productUtils";
import LoadState from "../components/LoadState.vue";
const { cart, remove, setQuantity, clearCart, promo: applied } = useShop();
const { products, loading, error, load } = useProducts();
const code = ref(applied.value),
  message = ref("");
const items = computed(() =>
  cart.value.map((x) => ({
    ...x,
    product: products.value.find((p) => p.id === x.id),
  })),
);
const validItems = computed(() =>
  items.value.filter((x) => x.product?.isAvailable),
);
const summary = computed(() => totals(validItems.value, applied.value));
function apply() {
  applied.value = isPromoCode(code.value)
    ? normalize(code.value).toUpperCase()
    : "";
  message.value = applied.value
    ? "Скидка 10% применена."
    : "Промокод не найден. Попробуйте WORK10.";
}
</script>
<template>
  <section class="page-head">
    <p class="eyebrow">Ваше пространство / Корзина</p>
    <h1>Всё нужное — рядом.</h1>
    <p>Проверьте выбранные вещи перед подготовкой заявки.</p>
  </section>
  <LoadState :loading="loading" :error="error" @retry="load"
    ><div v-if="items.length" class="cart-layout">
      <div>
        <article v-for="item in items" :key="item.id" class="cart-item">
          <div>
            <RouterLink :to="`/catalog/${item.id}`"
              ><h2>
                {{ item.product?.title || "Товар удалён из каталога" }}
              </h2></RouterLink
            >
            <p>
              {{
                item.product
                  ? money(productPrice(item.product))
                  : "Цена недоступна"
              }}
            </p>
            <p v-if="!item.product?.isAvailable" class="field-error">
              Недоступен, не включён в сумму заявки.
            </p>
          </div>
          <div class="quantity">
            <button
              :aria-label="`Уменьшить количество: ${item.product?.title}`"
              :disabled="item.quantity <= 1"
              @click="setQuantity(item.id, item.quantity - 1)"
            >
              −</button
            ><span>{{ item.quantity }}</span
            ><button
              :aria-label="`Увеличить количество: ${item.product?.title}`"
              :disabled="item.quantity >= 99"
              @click="setQuantity(item.id, item.quantity + 1)"
            >
              +
            </button>
          </div>
          <button class="text-button" @click="remove(item.id)">Удалить</button>
        </article>
        <button class="text-button" @click="clearCart">Очистить корзину</button>
      </div>
      <aside class="summary">
        <h2>Итого</h2>
        <form @submit.prevent="apply">
          <label for="promo">Промокод</label>
          <div class="promo">
            <input id="promo" v-model="code" placeholder="WORK10" /><button
              class="button"
              type="submit"
            >
              Применить
            </button>
          </div>
        </form>
        <p role="status">
          {{
            message ||
            (applied
              ? `Промокод ${applied} применён: −10%.`
              : "WORK10 или WELCOME10 — скидка 10%.")
          }}
        </p>
        <button
          v-if="applied"
          class="text-button"
          @click="
            applied = '';
            message = 'Промокод убран.';
          "
        >
          Убрать промокод
        </button>
        <dl>
          <dt>Товары</dt>
          <dd>{{ money(summary.subtotal) }}</dd>
          <dt>Скидка</dt>
          <dd>−{{ money(summary.discount) }}</dd>
          <dt>Всего</dt>
          <dd>
            <strong>{{ money(summary.total) }}</strong>
          </dd>
        </dl>
        <RouterLink
          v-if="validItems.length"
          class="button"
          :to="{ path: '/order', query: { product: 'cart' } }"
          >Подготовить заявку →</RouterLink
        >
        <p class="muted">Учебная заявка. Оплата не производится.</p>
      </aside>
    </div>
    <div v-else class="empty">
      <h2>В корзине пока пусто</h2>
      <p>Начните с одной полезной вещи для своего стола.</p>
      <RouterLink class="button" to="/catalog">Перейти в каталог</RouterLink>
    </div></LoadState
  >
</template>
