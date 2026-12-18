<script setup>
import BrandLogo from "./BrandLogo.vue";
</script>
<template>
  <footer class="site-footer">
    <div class="container footer-top">
      <div class="footer-brand">
        <RouterLink class="brand" to="/" aria-label="ТИХО — главная"
          ><BrandLogo
        /></RouterLink>
        <p>Вещи для работы.<br />Пространство для идей.</p>
        <span class="footer-note">Выбираем осознанно, живём неспешно.</span>
      </div>
      <div class="footer-column">
        <h2>Магазин</h2>
        <RouterLink to="/">Главная</RouterLink
        ><RouterLink to="/catalog">Каталог</RouterLink
        ><RouterLink to="/favorites">Избранное</RouterLink
        ><RouterLink to="/account">Личный кабинет</RouterLink>
      </div>
      <div class="footer-column">
        <h2>О проекте</h2>
        <RouterLink to="/about">О нас</RouterLink
        ><RouterLink to="/services">Услуги</RouterLink
        ><RouterLink to="/reviews">Отзывы</RouterLink
        ><RouterLink to="/faq">Частые вопросы</RouterLink>
      </div>
      <div class="footer-column footer-contact">
        <h2><RouterLink to="/contacts">Контакты</RouterLink></h2>
        <address>
          Москва, ул. Большая Никитская, 22<br /><span
            >Ежедневно, 10:00–20:00</span
          >
        </address>
        <a href="mailto:tiho.workspace@yandex.ru">tiho.workspace@yandex.ru ↗</a
        ><RouterLink to="/order">Написать нам →</RouterLink
        ><small
          >Демонстрационные контакты и адрес.<br />Магазин не принимает
          посетителей.</small
        >
      </div>
    </div>
    <div class="container footer-bottom">
      <small>© {{ new Date().getFullYear() }} ТИХО. Все права защищены.</small
      ><span>Учебный проект · Без реальной оплаты и доставки</span
      ><a href="#main">Наверх ↑</a>
    </div>
  </footer>
</template>
