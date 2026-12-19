<script setup>
import { ref } from "vue";
import {
  money,
  categories,
  productPrice,
  getProductStatus,
} from "../utils/productUtils";
import { useShop } from "../stores/shop";
defineProps({ product: { type: Object, required: true } });
const { favorites, toggleFavorite, add } = useShop();
const added = ref(false);
const base = import.meta.env.BASE_URL;
function addProduct(product) {
  add(product);
  added.value = true;
}
</script>
<template>
  <article class="product-card">
    <div class="product-art">
      <RouterLink :to="`/catalog/${product.id}`" :aria-label="product.title"
        ><img
          :src="`${base}images/${product.image}`"
          :alt="product.title"
          :aria-label="product.title"
          width="480"
          height="320"
          loading="lazy" /></RouterLink
      ><button
        class="favorite"
        :aria-label="`Избранное: ${product.title}`"
        :aria-pressed="favorites.includes(product.id)"
        @click="toggleFavorite(product.id)"
      >
        {{ favorites.includes(product.id) ? "♥" : "♡" }}</button
      ><span class="badge">{{ categories[product.category] }}</span>
    </div>
    <div class="card-body">
      <p class="eyebrow">
        {{ getProductStatus(product) }}
        <span>★ {{ product.rating }}</span>
      </p>
      <h2>
        <RouterLink :to="`/catalog/${product.id}`">{{
          product.title
        }}</RouterLink>
      </h2>
      <p class="description">{{ product.description }}</p>
      <div class="card-bottom">
        <strong
          ><del v-if="product.discountPercent">{{ money(product.price) }} </del
          >{{ money(productPrice(product))
          }}<small v-if="product.discountPercent">
            (−{{ product.discountPercent }}%)</small
          ></strong
        ><button
          :disabled="!product.isAvailable"
          class="button"
          @click="addProduct(product)"
        >
          {{ added ? "Добавлено · ещё +" : "В корзину +" }}
        </button>
      </div>
      <RouterLink class="details" :to="`/catalog/${product.id}`"
        >Подробнее →</RouterLink
      ><span class="sr-only" role="status">{{
        added ? `${product.title} добавлен в корзину` : ""
      }}</span>
    </div>
  </article>
</template>
