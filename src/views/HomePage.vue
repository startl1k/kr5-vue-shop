<script setup>
import CollectionSummary from "../components/CollectionSummary.vue";
import { useProducts } from "../composables/useProducts";
import LoadState from "../components/LoadState.vue";
import ProductList from "../components/ProductList.vue";
const { products, loading, error, load } = useProducts();
const base = import.meta.env.BASE_URL;
</script>
<template>
  <section class="hero">
    <div class="hero-copy">
      <p class="eyebrow">
        <span class="tiny-dot"></span> Простые вещи. Ваш особенный ритм.
      </p>
      <h1>Хорошие идеи<br />начинаются<br /><em>с вашего стола.</em></h1>
      <p>
        Свет, любимый блокнот и тёплый кофе.<br />Мы собрали вещи, с которыми
        хочется<br class="desktop-break" />
        замедлиться и сделать что-то хорошее.
      </p>
      <RouterLink class="button large" to="/catalog"
        >Найти своё <span>↗</span></RouterLink
      >
      <div class="hero-bottom">
        <span class="little-line"></span
        ><span>Продумано для жизни.<br />Выбрано с вниманием к деталям.</span>
      </div>
    </div>
    <div class="hero-visual">
      <img
        :src="`${base}images/workspace.svg`"
        alt="Уютное рабочее место: зелёная лампа, блокнот, чашка кофе и керамическая ваза"
        aria-label="Уютное рабочее место: зелёная лампа, блокнот, чашка кофе и керамическая ваза"
        width="800"
        height="880"
        fetchpriority="high"
      />
      <span class="visual-caption">ИСКУССТВО ПРОСТЫХ ВЕЩЕЙ / 2026</span>
      <div class="hero-label">
        <span class="tiny-dot"></span>
        <div>
          <small>В фокусе коллекции</small
          ><strong>Место для вдохновения</strong>
        </div>
        <RouterLink to="/catalog" aria-label="Посмотреть коллекцию"
          >↗</RouterLink
        >
      </div>
      <span class="visual-index">01 — 12 / КОЛЛЕКЦИЯ</span>
    </div>
  </section>
  <div class="values-strip">
    <div>
      <span>01</span>
      <p>Ничего случайного<small>Только полезные, продуманные вещи</small></p>
    </div>
    <div>
      <span>02</span>
      <p>
        Тактильное удовольствие<small
          >Фактуры, к которым хочется прикасаться</small
        >
      </p>
    </div>
    <div>
      <span>03</span>
      <p>В вашем ритме<small>Для работы, творчества и маленьких пауз</small></p>
    </div>
  </div>
  <section class="section">
    <div class="section-heading">
      <div>
        <p class="eyebrow">Маленькие детали большого дня</p>
        <h2>Будут к месту</h2>
      </div>
      <RouterLink to="/catalog">Весь каталог <span>↗</span></RouterLink>
    </div>
    <LoadState :loading="loading" :error="error" @retry="load"
      ><ProductList :products="products.slice(0, 3)"
    /></LoadState>
  </section>
  <section class="story-banner">
    <div class="story-symbol" aria-hidden="true">т.</div>
    <div>
      <p class="eyebrow">Философия ТИХО</p>
      <h2>Не больше вещей.<br /><em>Больше смысла.</em></h2>
      <p>
        Мы верим, что хорошее рабочее место начинается не с большого стола. А с
        ощущения, что всё на своём месте. И вы — тоже.
      </p>
      <RouterLink to="/about">Познакомиться с нами ↗</RouterLink>
    </div>
  </section>
  <section class="section home-help">
    <div>
      <p class="eyebrow">Мы рядом</p>
      <h2>Покупать спокойно —<br />тоже привычка.</h2>
    </div>
    <div class="help-links">
      <RouterLink to="/catalog"
        ><span>Что говорят о вещах</span>Отзывы в карточках ↗</RouterLink
      ><RouterLink to="/catalog"
        ><span>Ответы без лишних слов</span>Вопросы о товарах ↗</RouterLink
      ><RouterLink to="/services"
        ><span>От выбора до распаковки</span>Наши услуги ↗</RouterLink
      >
    </div>
  </section>
  <CollectionSummary v-if="!loading && !error" :products="products" />
</template>
