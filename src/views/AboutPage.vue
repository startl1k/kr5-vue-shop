<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
const route = useRoute();
const contacts = computed(() => route.path === "/contacts");
const services = computed(() => route.path === "/services");
const base = import.meta.env.BASE_URL;
const items = [
  [
    "01",
    "Помощь с выбором",
    "Подберём освещение, аксессуары и небольшие детали под ваши привычки и рабочее пространство.",
  ],
  [
    "02",
    "Подарочные наборы",
    "Соберём вещи в одну историю: для нового проекта, домашнего кабинета или человека, который любит детали.",
  ],
  [
    "03",
    "Доставка и упаковка",
    "В концепции магазина предусмотрены бережная упаковка и доставка по Москве и России. В демоверсии услуги не оказываются.",
  ],
  [
    "04",
    "Забота после покупки",
    "Ответим на вопросы об уходе и использовании. Для проверки обратной связи на сайте есть демонстрационная форма.",
  ],
];
</script>
<template>
  <section class="page-head">
    <p class="eyebrow">
      ТИХО / {{ contacts ? "Контакты" : services ? "Услуги" : "О нас" }}
    </p>
    <h1 v-if="contacts">Будем на связи.</h1>
    <h1 v-else-if="services">Забота —<br /><em>тоже часть вещи.</em></h1>
    <h1 v-else>Больше внимания.<br /><em>Меньше шума.</em></h1>
    <p>
      {{
        services
          ? "От первой идеи до последней детали вашего пространства."
          : "Магазин простых вещей для работы и жизни в собственном ритме."
      }}
    </p>
  </section>
  <template v-if="services"
    ><p class="notice">
      Это описание концепции учебного магазина. Услуги, доставка и реальные
      продажи пока не осуществляются.
    </p>
    <div class="services-grid">
      <article v-for="item in items" :key="item[0]" class="service-card">
        <span class="service-number">{{ item[0] }} /</span>
        <h2>{{ item[1] }}</h2>
        <p>{{ item[2] }}</p>
        <RouterLink to="/order">Обсудить детали ↗</RouterLink>
      </article>
    </div></template
  ><template v-else-if="!contacts"
    ><section class="about-story">
      <img
        :src="`${base}images/workspace.svg`"
        alt="Рабочее место в спокойных природных оттенках"
        aria-label="Рабочее место в спокойных природных оттенках"
        width="800"
        height="880"
      />
      <div>
        <p class="eyebrow">Наша философия</p>
        <h2>
          Хорошие вещи<br />не требуют внимания.<br /><em
            >Они его освобождают.</em
          >
        </h2>
        <p>
          ТИХО — про пространство, в котором легко быть собой. Про тёплый свет
          вечером, чистую страницу утром и чашку, которая удобно лежит в руке.
        </p>
        <p>
          В нашей коллекции нет случайных вещей: мы соединяем функциональность,
          спокойную эстетику и приятные фактуры. Чтобы каждый предмет помогал
          вам делать своё дело — и вовремя отдыхать.
        </p>
        <RouterLink class="button" to="/catalog"
          >Посмотреть коллекцию ↗</RouterLink
        >
      </div>
    </section>
    <section class="section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Три простых принципа</p>
          <h2>То, во что мы верим</h2>
        </div>
      </div>
      <div class="services-grid principles">
        <article class="service-card">
          <span class="service-number">01 /</span>
          <h3>Меньше, но лучше</h3>
          <p>Двенадцать продуманных вещей вместо бесконечного выбора.</p>
        </article>
        <article class="service-card">
          <span class="service-number">02 /</span>
          <h3>Красота в пользе</h3>
          <p>Лаконичный дизайн, который работает каждый день.</p>
        </article>
        <article class="service-card">
          <span class="service-number">03 /</span>
          <h3>Честность в деталях</h3>
          <p>
            Это учебный проект. Мы открыто обозначаем демонстрационные данные и
            не принимаем оплату.
          </p>
        </article>
      </div>
    </section></template
  >
  <section class="contact-banner">
    <div>
      <p class="eyebrow">Будем на связи</p>
      <h2>Начнём с разговора?</h2>
      <p>Москва, ул. Большая Никитская, 22<br />tiho.workspace@yandex.ru</p>
      <small
        >Адрес и почта — для демонстрации, посещение и доставка не
        предусмотрены.</small
      >
    </div>
    <RouterLink class="button" to="/order">Написать нам ↗</RouterLink>
  </section>
</template>
