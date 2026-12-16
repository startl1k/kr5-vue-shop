<script setup>
import { useProducts } from "../composables/useProducts";
import LoadState from "../components/LoadState.vue";
import ProductList from "../components/ProductList.vue";
const { products, loading, error, load } = useProducts();
const base = import.meta.env.BASE_URL;
</script>
<template>
  <section class="hero">
    <div class="hero-copy">
      <p class="eyebrow">Для работы и отдыха / Коллекция 2026</p>
      <h1>Хорошие идеи<br />начинаются<br /><em>с вашего стола.</em></h1>
      <p>
        Свет, любимый блокнот и тёплый кофе.<br />Простые вещи, с которыми
        работать приятнее.
      </p>
      <RouterLink class="button large" to="/catalog"
        >Собрать своё пространство ↗</RouterLink
      ><span class="hero-note">Меньше лишнего. Больше внимания к деталям.</span>
    </div>
    <div class="hero-visual">
      <span class="visual-caption">РАБОЧЕЕ МЕСТО / 01</span
      ><img
        :src="`${base}images/lamp.svg`"
        alt="Настольная лампа для рабочего места"
        width="480"
        height="320"
      />
      <div class="hero-label">
        <span>В фокусе</span><strong>Настольная лампа</strong
        ><RouterLink to="/catalog/1">Посмотреть →</RouterLink>
      </div>
    </div>
  </section>
  <section class="section">
    <div class="section-heading">
      <div>
        <p class="eyebrow">Небольшие вещи. Большая разница.</p>
        <h2>На вашем столе</h2>
      </div>
      <RouterLink to="/catalog">Весь каталог ↗</RouterLink>
    </div>
    <LoadState :loading="loading" :error="error" @retry="load"
      ><ProductList :products="products.slice(0, 3)"
    /></LoadState>
  </section>
  <section class="about">
    <p class="eyebrow">О проекте</p>
    <h2>Знакомый магазин.<br />Новая архитектура.</h2>
    <p>
      ShopProject продолжает КР №1–4: те же товары для рабочего места, теперь в
      SPA на Vue. Корзина, избранное и заявка объединены в один понятный
      сценарий.
    </p>
  </section>
</template>
