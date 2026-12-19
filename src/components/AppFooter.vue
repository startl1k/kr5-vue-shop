<script setup>
import BrandLogo from "./BrandLogo.vue";
import SocialLinks from "./SocialLinks.vue";
</script>
<template>
  <footer class="site-footer reference-footer">
    <div class="container">
      <div class="reference-footer-grid">
        <div>
          <RouterLink class="brand" to="/" aria-label="ТИХО — главная"
            ><BrandLogo
          /></RouterLink>
          <p class="reference-footer-description">
            Вещи без лишнего шума.<br />Для работы, вдохновения и своего ритма.
          </p>
          <span class="footer-note"
            >Небольшая коллекция. Большое внимание.</span
          >
        </div>
        <div>
          <h2>Навигация по сайту</h2>
          <nav class="reference-footer-links" aria-label="Навигация в подвале">
            <RouterLink to="/">Главная</RouterLink
            ><RouterLink to="/catalog">Каталог</RouterLink
            ><RouterLink to="/about">О нас</RouterLink
            ><RouterLink to="/contacts">Контакты</RouterLink>
          </nav>
        </div>
        <div>
          <h2><RouterLink to="/contacts">Контакты ↗</RouterLink></h2>
          <address class="reference-contact-list">
            <p>
              <span aria-hidden="true">⌖</span
              ><span
                >Москва, ул. Большая Никитская, д. 22<small
                  >Условный адрес учебного проекта</small
                ></span
              >
            </p>
            <p>
              <span aria-hidden="true">☎</span
              ><span
                >+7 (495) 748-26-39<small
                  >Демонстрационный номер, не для звонков</small
                ></span
              >
            </p>
            <p>
              <span aria-hidden="true">◷</span
              ><span>Пн–Пт, 10:00–19:00 · по Москве</span>
            </p>
            <p>
              <span aria-hidden="true">✉</span
              ><span
                >support@tihostore.ru<small
                  >Демо-почта, работоспособность не подтверждена</small
                ></span
              >
            </p>
          </address>
          <SocialLinks />
        </div>
      </div>
      <div class="footer-bottom">
        <small>© {{ new Date().getFullYear() }} Тихо. Все права защищены.</small
        ><span>Учебная витрина · без оплаты и реальных заказов</span>
      </div>
    </div>
  </footer>
</template>
