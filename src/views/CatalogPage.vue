<script setup>
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { useProducts } from "../composables/useProducts";
import { useShop } from "../stores/shop";
import { filterProducts } from "../utils/productUtils";
import CatalogControls from "../components/CatalogControls.vue";
import ProductList from "../components/ProductList.vue";
import LoadState from "../components/LoadState.vue";
const route = useRoute(),
  { favorites } = useShop();
const { products, loading, error, load } = useProducts();
const defaults = () => ({
  search: "",
  category: "",
  sort: "default",
  available: false,
});
const controls = ref(defaults()),
  page = ref(1);
const isFavorites = computed(() => route.path === "/favorites");
const filtered = computed(() =>
  filterProducts(
    isFavorites.value
      ? products.value.filter((p) => favorites.value.includes(p.id))
      : products.value,
    controls.value,
  ),
);
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / 3)));
const currentPage = computed(() => Math.min(page.value, pages.value));
const visible = computed(() =>
  filtered.value.slice((currentPage.value - 1) * 3, currentPage.value * 3),
);
function update(value) {
  controls.value = value;
  page.value = 1;
}
</script>
<template>
  <section class="page-head">
    <p class="eyebrow">Главная / {{ isFavorites ? "Избранное" : "Каталог" }}</p>
    <h1>
      {{ isFavorites ? "Ваши любимые вещи" : "Для вашего рабочего места" }}
    </h1>
    <p>Выбирайте то, что помогает сосредоточиться на главном.</p>
  </section>
  <CatalogControls
    :model-value="controls"
    @update:model-value="update"
    @reset="update(defaults())"
  /><LoadState :loading="loading" :error="error" @retry="load"
    ><p class="result-count" role="status">
      Найдено товаров: {{ filtered.length }}
    </p>
    <ProductList :products="visible" />
    <nav v-if="pages > 1" class="pagination" aria-label="Страницы каталога">
      <button
        v-for="n in pages"
        :key="n"
        :aria-current="currentPage === n ? 'page' : undefined"
        @click="page = n"
      >
        {{ n }}
      </button>
    </nav></LoadState
  >
</template>
