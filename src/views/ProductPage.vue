<script setup>
import { ref, watch, onBeforeUnmount } from "vue";
import { useRoute } from "vue-router";
import { getProductById } from "../api/productsApi";
import { useShop } from "../stores/shop";
import {
  money,
  categories,
  productPrice,
  getProductStatus,
} from "../utils/productUtils";
import LoadState from "../components/LoadState.vue";
import ProductDiscussion from "../components/ProductDiscussion.vue";
const route = useRoute(),
  { add, favorites, toggleFavorite } = useShop();
const product = ref(null),
  loading = ref(true),
  error = ref(""),
  added = ref(false);
const base = import.meta.env.BASE_URL;
let controller;
async function load() {
  controller?.abort();
  const current = (controller = new AbortController());
  loading.value = true;
  error.value = "";
  added.value = false;
  try {
    const data = await getProductById(route.params.productId, {
      signal: current.signal,
    });
    if (!current.signal.aborted) product.value = data;
  } catch (e) {
    if (!current.signal.aborted) error.value = e.message;
  } finally {
    if (!current.signal.aborted) loading.value = false;
  }
}
watch(() => route.params.productId, load, { immediate: true });
onBeforeUnmount(() => controller?.abort());
</script>
<template>
  <p class="breadcrumbs">
    <RouterLink to="/catalog">← Назад в каталог</RouterLink>
  </p>
  <LoadState :loading="loading" :error="error" @retry="load"
    ><template v-if="product"
      ><article class="product-detail">
        <div class="detail-image">
          <img
            :src="`${base}images/${product.image}`"
            :alt="product.title"
            :aria-label="product.title"
            width="480"
            height="320"
          />
        </div>
        <div>
          <p class="eyebrow">{{ categories[product.category] }}</p>
          <h1>{{ product.title }}</h1>
          <p>{{ product.description }}</p>
          <dl>
            <dt>Характеристика</dt>
            <dd>{{ product.feature }}</dd>
            <dt>Рейтинг</dt>
            <dd>★ {{ product.rating }} / 5</dd>
            <dt>Наличие</dt>
            <dd>{{ getProductStatus(product) }}</dd>
          </dl>
          <p class="detail-price">
            <del v-if="product.discountPercent"
              >{{ money(product.price) }} </del>{{ money(productPrice(product))
            }}<small v-if="product.discountPercent">
              (−{{ product.discountPercent }}%)</small
            >
          </p>
          <div class="actions">
            <button
              class="button"
              :disabled="!product.isAvailable"
              @click="
                add(product);
                added = true;
              "
            >
              {{ added ? "Добавлено · ещё +" : "В корзину +" }}</button><button
              class="button secondary"
              :aria-pressed="favorites.includes(product.id)"
              @click="toggleFavorite(product.id)"
            >
              {{
                favorites.includes(product.id)
                  ? "♥ В избранном"
                  : "♡ В избранное"
              }}</button
            ><RouterLink
              class="details"
              :to="{ path: '/order', query: { product: product.id } }"
              >Оставить заявку →</RouterLink
            >
          </div>
          <p v-if="added" role="status">Товар добавлен в корзину.</p>
        </div>
      </article>
      <ProductDiscussion :key="product.id" :product="product" />
    </template>
    <div v-else class="empty">
      <h1>Товар не найден</h1>
      <p>Возможно, он был удалён или ссылка указана неверно.</p>
      <RouterLink class="button" to="/catalog">Вернуться в каталог</RouterLink>
    </div></LoadState
  >
</template>
