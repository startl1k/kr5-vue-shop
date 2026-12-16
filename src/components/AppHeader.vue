<script setup>
import { useShop } from "../stores/shop";
const { count, favorites, theme } = useShop();
</script>
<template>
  <header class="header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand">ShopProject<span> / </span></RouterLink>
      <nav aria-label="Основная навигация">
        <RouterLink to="/">Главная</RouterLink
        ><RouterLink to="/catalog">Каталог</RouterLink
        ><RouterLink to="/order">Заявка</RouterLink
        ><RouterLink to="/favorites"
          >Избранное
          <span class="counter">{{ favorites.length }}</span></RouterLink
        ><RouterLink to="/cart"
          >Корзина <span class="counter">{{ count }}</span></RouterLink
        >
      </nav>
      <button
        class="theme-button"
        @click="theme = theme === 'dark' ? 'light' : 'dark'"
        :aria-label="theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'"
      >
        {{ theme === "dark" ? "☀" : "◐" }}
      </button>
    </div>
  </header>
</template>
