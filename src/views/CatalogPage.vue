<script setup>
import CollectionSummary from "../components/CollectionSummary.vue";
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useProducts } from "../composables/useProducts";
import { useShop } from "../stores/shop";
import { filterProducts } from "../utils/productUtils";
import CatalogControls from "../components/CatalogControls.vue";
import ProductList from "../components/ProductList.vue";
import LoadState from "../components/LoadState.vue";
const route = useRoute();
const { favorites } = useShop();
const { products, loading, error, load } = useProducts();
const defaults = () => ({
  search: "",
  category: "",
  sort: "default",
  available: false,
  minPrice: "",
  maxPrice: "",
});
const controls = ref(defaults());
const isFavorites = computed(() => route.path === "/favorites");
watch(isFavorites, () => {
  controls.value = defaults();
});
const filtered = computed(() =>
  filterProducts(
    isFavorites.value
      ? products.value.filter((p) => favorites.value.includes(p.id))
      : products.value,
    controls.value,
  ),
);
</script>
<template>
  <section class="page-head">
    <p class="eyebrow">
      <RouterLink to="/">Главная</RouterLink> /
      {{ isFavorites ? "Избранное" : "Каталог" }}
    </p>
    <h1>
      {{ isFavorites ? "Ваши любимые вещи" : "Для вашего рабочего места"
      }}<span class="heading-dot">.</span>
    </h1>
    <p>Ничего лишнего. Только то, что помогает сосредоточиться на главном.</p>
  </section>
  <div class="catalog-layout" :class="{ 'full-catalog': !isFavorites }">
    <aside class="catalog-sidebar" aria-label="Фильтры каталога">
      <div class="filter-heading">Найти своё <span>↙</span></div>
      <CatalogControls
        :model-value="controls"
        @update:model-value="controls = $event"
        @reset="controls = defaults()"
      />
      <div class="filter-note">
        <span>Нужна подсказка?</span>
        <p>Поможем собрать пространство под ваши привычки.</p>
        <RouterLink to="/order">Спросить нас ↗</RouterLink>
      </div>
    </aside>
    <div class="catalog-results">
      <LoadState :loading="loading" :error="error" @retry="load"
        ><div class="catalog-result-bar">
          <p class="result-count" role="status">
            Найдено товаров: {{ filtered.length }}
          </p>
          <span>Вещи со смыслом / ТИХО</span>
        </div>
        <ProductList :products="filtered" />
        <p v-if="filtered.length" class="catalog-end">
          Вы посмотрели все {{ filtered.length }} товаров.
          <RouterLink to="/faq">Остались вопросы? ↗</RouterLink>
        </p></LoadState
      >
    </div>
  </div>
  <CollectionSummary v-if="!loading && !error" :products="products" />
</template>
