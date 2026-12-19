<script setup>
import { ref } from "vue";
import SocialLinks from "../components/SocialLinks.vue";
const base = import.meta.env.BASE_URL;
const mapVisible = ref(false);
</script>
<template>
  <div class="reference-page">
    <p class="breadcrumbs">
      <RouterLink to="/">Главная</RouterLink> › Контакты
    </p>
    <header class="reference-intro">
      <p class="eyebrow">Контакты</p>
      <h1>Давайте будем на связи.</h1>
      <p>
        Все контактные данные здесь — с честной оговоркой об учебном формате.
      </p>
    </header>
    <div class="reference-columns">
      <div>
        <section class="reference-contact-block">
          <p class="eyebrow">Адрес в макете</p>
          <h2>Москва,<br />Большая Никитская, 22</h2>
          <p>
            Центральный административный округ<br />Ориентир: метро «Арбатская»
          </p>
          <p class="muted">
            Адрес выбран для учебного оформления. Магазин Тихо здесь не
            располагается; приезжать за товаром не нужно.
          </p>
          <iframe
            v-if="mapVisible"
            class="reference-map"
            src="https://yandex.ru/map-widget/v1/?text=Москва%2C%20Большая%20Никитская%2C%2022&amp;z=16"
            title="Карта условного адреса учебного проекта"
            width="560"
            height="260"
            loading="lazy"
            referrerpolicy="no-referrer"
          ></iframe>
          <div v-else class="reference-map-placeholder">
            <span aria-hidden="true">⌖</span>
            <p>Большая Никитская, 22 · Москва</p>
            <button class="button secondary" @click="mapVisible = true">
              Загрузить Яндекс Карту</button
            ><small
              >Карта загрузится с внешнего сервиса только по нажатию.</small
            >
          </div>
          <a
            href="https://yandex.ru/maps/?text=Москва%2C%20Большая%20Никитская%2C%2022"
            target="_blank"
            rel="noopener noreferrer"
            >Открыть адрес на Яндекс Картах ↗</a
          >
        </section>
        <section class="reference-contact-block">
          <p class="eyebrow">Телефоны в макете</p>
          <h2>+7 (495) 748-26-39</h2>
          <p>Отдел продаж — доб. 101<br />Вопросы доставки — доб. 102</p>
          <small>Демонстрационный номер. Звонки не принимаются.</small>
        </section>
        <section class="reference-contact-block">
          <p class="eyebrow">Время работы в макете</p>
          <p>Понедельник — пятница<br />10:00–19:00, московское время</p>
        </section>
        <section class="reference-contact-block">
          <p class="eyebrow">Почта проекта</p>
          <h2 class="reference-email">support@tihostore.ru</h2>
          <p>
            Адрес для макета. Существование ящика не подтверждено. Не
            отправляйте сюда личные данные.
          </p>
        </section>
      </div>
      <div>
        <section class="reference-illustration">
          <img
            :src="`${base}images/clock.svg`"
            alt="Настольные часы — время для главного"
            aria-label="Настольные часы — время для главного"
            width="480"
            height="320"
          />
          <div>
            <p class="eyebrow">Не торопим. Помогаем разобраться.</p>
            <h2>Узнайте вещь поближе.</h2>
            <p>
              Отзывы и ответы о характеристиках и использовании находятся в
              карточках товаров.
            </p>
            <RouterLink class="button" to="/catalog"
              >Найти свой товар ↗</RouterLink
            ><SocialLinks />
          </div>
        </section>
        <section class="reference-team">
          <p class="eyebrow">Нужный человек для вашего вопроса</p>
          <h2>Команда на связи</h2>
          <p>
            Вымышленные сотрудники и контакты для учебного макета. Звонки и
            обращения не принимаются.
          </p>
          <div class="reference-team-grid">
            <article>
              <small>Менеджер по продажам</small>
              <h3>Александра Смирнова</h3>
              <p>Подбор товаров и комплектация рабочего места.</p>
              <p>☎ +7 (495) 748-26-39<br />доб. 101 · демо</p>
              <p>Пн–Пт, 10:00–19:00 МСК</p>
              <RouterLink to="/catalog">Подобрать товары ↗</RouterLink>
            </article>
            <article>
              <small>Специалист по доставке</small>
              <h3>Михаил Волков</h3>
              <p>Способы получения и условия самовывоза.</p>
              <p>☎ +7 (495) 748-26-39<br />доб. 102 · демо</p>
              <p>Пн–Пт, 10:00–18:00 МСК</p>
              <RouterLink to="/services">Условия получения ↗</RouterLink>
            </article>
          </div>
        </section>
      </div>
    </div>
    <section class="reference-closing">
      <p class="eyebrow">Простой путь к ответу</p>
      <h2>С чего начать?</h2>
      <div class="reference-features">
        <article>
          <small>01 / О ТОВАРЕ</small>
          <h3>Изучите детали</h3>
          <p>
            Характеристики, отзывы и ответы на вопросы — в карточке выбранного
            предмета.
          </p>
          <RouterLink to="/catalog">Открыть каталог ↗</RouterLink>
        </article>
        <article>
          <small>02 / О ПОЛУЧЕНИИ</small>
          <h3>Сравните варианты</h3>
          <p>
            Посмотрите демонстрационные условия получения. Реальная доставка не
            выполняется.
          </p>
          <RouterLink to="/services">Условия доставки ↗</RouterLink>
        </article>
        <article>
          <small>03 / О ЗАЯВКЕ</small>
          <h3>Попробуйте оформление</h3>
          <p>
            Проверьте работу формы с вымышленными контактами. Реальные заказы не
            создаются.
          </p>
          <RouterLink to="/order">Перейти к демо-заявке ↗</RouterLink>
        </article>
      </div>
    </section>
  </div>
</template>
