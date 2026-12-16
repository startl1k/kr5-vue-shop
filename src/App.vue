<script setup>
import { watchEffect } from "vue";
import AppHeader from "./components/AppHeader.vue";
import { useShop, storageWarning } from "./stores/shop";
const { theme } = useShop();
watchEffect(() => (document.documentElement.dataset.theme = theme.value));
</script>
<template>
  <a class="skip-link" href="#main">Перейти к содержимому</a>
  <AppHeader />
  <main id="main" class="container" tabindex="-1">
    <p v-if="storageWarning" role="status" class="notice">
      {{ storageWarning }}
    </p>
    <RouterView />
  </main>
  <footer class="container footer">
    <RouterLink to="/" class="brand">ShopProject<span> / </span></RouterLink>
    <p>Вещи для работы. Пространство для идей.</p>
    <small
      >КР №5 · Vue 3 · Учебный магазин, без оплаты и реальных заказов.</small
    >
  </footer>
</template>
