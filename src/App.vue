<script setup>
import { watchEffect } from "vue";
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import BackToTop from "./components/BackToTop.vue";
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
  <AppFooter />
  <BackToTop />
</template>
