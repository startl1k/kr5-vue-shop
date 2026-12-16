<script setup>
import ProductCard from "./ProductCard.vue";
defineProps({ products: { type: Array, required: true } });
</script>
<template>
  <div v-if="products.length" class="product-grid">
    <ProductCard
      v-for="product in products"
      :key="product.id"
      :product="product"
    />
  </div>
  <div v-else class="empty">
    <h2>Ничего не найдено</h2>
    <p>Измените фильтры или добавьте товары в избранное.</p>
  </div>
</template>
