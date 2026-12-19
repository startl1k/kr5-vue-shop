<script setup>
import { ref, computed, watch, reactive } from "vue";
import { readStorage, writeStorage } from "../utils/storage";
import {
  getProductDiscussion,
  normalizeReviews,
} from "../utils/productDiscussion";
const props = defineProps({ product: { type: Object, required: true } });
const storageKey = "shop-product-reviews";
const reviews = ref(normalizeReviews(readStorage(storageKey, [])));
// Keep existing named-product reviews visible when moving to product cards.
const legacy = readStorage("shop-reviews", []);
const legacyReviews = reactive(Array.isArray(legacy) ? legacy : []);
const discussion = computed(() => getProductDiscussion(props.product));
const all = computed(() => [
  ...reviews.value.filter((r) => r.productId === props.product.id),
  ...normalizeReviews(
    legacyReviews
      .filter((r) => r?.product === props.product.title)
      .map((r) => ({ ...r, productId: props.product.id })),
  ).map((r) => ({ ...r, legacy: true })),
  ...discussion.value.reviews,
]);
const search = ref("");
const filtered = computed(() =>
  discussion.value.questions.filter((q) =>
    q
      .join(" ")
      .toLocaleLowerCase("ru")
      .includes(search.value.trim().toLocaleLowerCase("ru")),
  ),
);
const defaults = () => ({ name: "", text: "", rating: 5, consent: false });
const form = ref(defaults());
const message = ref(""),
  error = ref("");
watch(
  () => props.product.id,
  () => {
    form.value = defaults();
    search.value = "";
    message.value = "";
    error.value = "";
  },
);
function submit() {
  message.value = "";
  error.value = "";
  const { name, text, rating, consent } = form.value;
  if (
    name.trim().length < 2 ||
    name.length > 80 ||
    text.trim().length < 15 ||
    text.length > 1000 ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    !consent
  ) {
    error.value =
      "Укажите имя от 2 символов, отзыв от 15 символов, оценку и согласие на локальное сохранение.";
    return;
  }
  reviews.value = [
    {
      id: `local-${crypto.randomUUID()}`,
      productId: props.product.id,
      name: name.trim(),
      text: text.trim(),
      rating,
    },
    ...reviews.value,
  ].slice(0, 50);
  message.value = writeStorage(storageKey, reviews.value)
    ? "Отзыв сохранён только в этом браузере. Он не опубликован в интернете."
    : "Отзыв добавлен на эту сессию. Локальное хранилище недоступно.";
  form.value = defaults();
}
function remove(id, legacy) {
  if (legacy) {
    const index = legacyReviews.findIndex(
      (r) => r?.id === id && r?.product === props.product.title,
    );
    if (index >= 0) legacyReviews.splice(index, 1);
    writeStorage("shop-reviews", legacyReviews);
  } else reviews.value = reviews.value.filter((r) => r.id !== id);
  message.value = writeStorage(storageKey, reviews.value)
    ? "Ваш отзыв удалён из этого браузера."
    : "Отзыв скрыт на эту сессию. Не удалось обновить хранилище.";
}
</script>
<template>
  <div class="product-discussion">
    <nav class="discussion-links" aria-label="Разделы товара">
      <a
        href="#product-reviews"
        @click.prevent="$refs.reviewsSection.scrollIntoView({ block: 'start' })"
        >Отзывы ({{ all.length }})</a
      ><a
        href="#product-questions"
        @click.prevent="
          $refs.questionsSection.scrollIntoView({ block: 'start' })
        "
        >Вопросы о товаре</a
      >
    </nav>
    <section
      id="product-reviews"
      ref="reviewsSection"
      class="discussion-section"
    >
      <p class="eyebrow">Опыт использования</p>
      <h2>Отзывы о товаре «{{ product.title }}»</h2>
      <p class="notice">
        Примеры отзывов вымышлены, покупки не подтверждены. Ваш отзыв виден
        только в этом браузере.
      </p>
      <div class="reviews-grid">
        <article v-for="r in all" :key="r.id" class="review-card">
          <div class="review-top">
            <strong>{{ r.name }}</strong
            ><span class="review-stars" :aria-label="`${r.rating} из 5`"
              >{{ "★".repeat(r.rating) }}{{ "☆".repeat(5 - r.rating) }}</span
            >
          </div>
          <small>{{
            r.demo ? "Демонстрационный отзыв" : "Ваш локальный отзыв"
          }}</small>
          <h3>{{ product.title }}</h3>
          <p>{{ r.text }}</p>
          <button
            v-if="!r.demo"
            class="text-button"
            @click="remove(r.id, r.legacy)"
          >
            Удалить отзыв
          </button>
        </article>
      </div>
      <form class="profile-form discussion-form" @submit.prevent="submit">
        <h3>Оставить отзыв</h3>
        <p>Товар: {{ product.title }}</p>
        <div class="form-two">
          <label
            >Ваше имя<input
              v-model="form.name"
              required
              minlength="2"
              maxlength="80"
              autocomplete="given-name" /></label
          ><label
            >Ваша оценка<select v-model.number="form.rating">
              <option v-for="n in 5" :key="n" :value="n">{{ n }} из 5</option>
            </select></label
          >
        </div>
        <label
          >Отзыв<textarea
            v-model="form.text"
            required
            minlength="15"
            maxlength="1000"
            rows="4"
            placeholder="Расскажите об использовании этого товара"
          ></textarea></label
        ><label class="checkbox"
          ><input v-model="form.consent" type="checkbox" required />Согласен
          сохранить имя и отзыв в этом браузере</label
        >
        <p v-if="error" role="alert" class="field-error">{{ error }}</p>
        <button class="button" type="submit">Сохранить отзыв ↗</button>
      </form>
      <p v-if="message" class="notice" role="status">{{ message }}</p>
    </section>
    <section
      id="product-questions"
      ref="questionsSection"
      class="discussion-section"
    >
      <p class="eyebrow">Детали перед выбором</p>
      <h2>Вопросы о товаре «{{ product.title }}»</h2>
      <label class="faq-search"
        >Поиск по вопросам<input
          v-model="search"
          type="search"
          placeholder="Найти ответ о товаре"
      /></label>
      <details v-for="q in filtered" :key="q[0]" class="faq-item">
        <summary>{{ q[0] }}</summary>
        <p>{{ q[1] }}</p>
      </details>
      <p v-if="!filtered.length" class="empty">
        Таких вопросов пока нет. Попробуйте другой запрос.
      </p>
      <p>
        Не нашли ответ?
        <RouterLink :to="{ path: '/order', query: { product: product.id } }"
          >Задать вопрос об этом товаре ↗</RouterLink
        >
      </p>
    </section>
  </div>
</template>
