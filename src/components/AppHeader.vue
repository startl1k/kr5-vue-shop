<script setup>
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useShop } from "../stores/shop";
import BrandLogo from "./BrandLogo.vue";
const { count, favorites, theme } = useShop();
const open = ref(false);
const route = useRoute();
watch(
  () => route.fullPath,
  () => {
    open.value = false;
  },
);
</script>
<template>
  <header class="header reference-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand" aria-label="ТИХО — главная"
        ><BrandLogo
      /></RouterLink>
      <button
        class="menu-toggle theme-button"
        :aria-expanded="open"
        aria-controls="main-nav"
        aria-label="Открыть меню"
        @click="open = !open"
      >
        {{ open ? "×" : "☰" }}
      </button>
      <nav
        id="main-nav"
        :class="{ 'is-open': open }"
        aria-label="Основная навигация"
      >
        <RouterLink to="/">Главная</RouterLink>
        <RouterLink to="/catalog">Каталог</RouterLink>
        <RouterLink to="/about">О нас</RouterLink>
        <RouterLink to="/contacts">Контакты</RouterLink>
        <RouterLink to="/order" class="header-mobile-order"
          >Оставить заявку ↗</RouterLink
        >
      </nav>
      <RouterLink to="/order" class="button header-order"
        >Оставить заявку ↗</RouterLink
      >
      <div class="header-tools">
        <button
          class="theme-button"
          @click="theme = theme === 'dark' ? 'light' : 'dark'"
          :aria-label="theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'"
        >
          {{ theme === "dark" ? "☀" : "◐" }}
        </button>
        <RouterLink to="/account" class="tool-link" aria-label="Личный кабинет"
          ><svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg
        ></RouterLink>
        <RouterLink
          to="/favorites"
          class="tool-link"
          :aria-label="`Избранное: ${favorites.length}`"
          ><svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M20.8 4.6a5.3 5.3 0 0 0-7.5 0L12 6l-1.3-1.4a5.3 5.3 0 0 0-7.5 7.5L12 21l8.8-8.9a5.3 5.3 0 0 0 0-7.5Z"
            /></svg
          ><span v-if="favorites.length" class="counter">{{
            favorites.length
          }}</span></RouterLink
        >
        <RouterLink
          to="/cart"
          class="tool-link cart-tool"
          :aria-label="`Корзина: ${count}`"
          ><svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 7h14l1 14H4L5 7Z" />
            <path d="M8 8V6a4 4 0 0 1 8 0v2" /></svg
          ><span class="counter">{{ count }}</span></RouterLink
        >
      </div>
    </div>
  </header>
</template>
