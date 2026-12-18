<script setup>
import { ref, computed } from 'vue';
import { readStorage, writeStorage } from '../utils/storage';
const seed = [
{ id: 'demo-1', name: 'Александра', product: 'Настольная лампа', rating: 5, text: 'Именно такой мягкий свет хотелось для вечерней работы. Ничего лишнего, приятный оттенок и аккуратное основание.', date: '2026-11-20', demo: true },
{ id: 'demo-2', name: 'Михаил', product: 'Блокнот', rating: 5, text: 'Бумага приятная, разметка не отвлекает. Нравится, когда обычная повседневная вещь сделана с вниманием.', date: '2026-11-16', demo: true },
{ id: 'demo-3', name: 'Дарья', product: 'Коврик для стола', rating: 4, text: 'Рабочее место стало выглядеть собраннее. Хотелось бы ещё один размер для небольшого стола.', date: '2026-11-12', demo: true }
];
const saved = readStorage('shop-reviews', []);
const reviews = ref(Array.isArray(saved) ? saved.filter(r => r && typeof r.name === 'string' && typeof r.text === 'string' && typeof r.product === 'string' && typeof r.id === 'string' && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5).slice(0, 50) : []);
const all = computed(() => [...reviews.value, ...seed]);
const form = ref({ name: '', product: '', rating: 5, text: '', consent: false });
const message = ref('');
const error = ref('');
function submit() {
  error.value = ''; message.value = '';
  if (form.value.name.trim().length < 2 || form.value.text.trim().length < 15 || !form.value.product.trim() || !form.value.consent) { error.value = 'Укажите имя от 2 символов, товар, отзыв от 15 символов и согласие на локальное сохранение.'; return; }
  const { consent, ...entry } = form.value;
  reviews.value.unshift({ ...entry, name: entry.name.trim(), text: entry.text.trim(), id: `local-${Date.now()}`, date: new Date().toISOString().slice(0,10) });
  reviews.value = reviews.value.slice(0,50);
  message.value = writeStorage('shop-reviews', reviews.value) ? 'Спасибо! Отзыв сохранён в этом браузере. Он не опубликован в интернете.' : 'Отзыв добавлен на эту сессию. Локальное хранилище недоступно.';
  form.value = { name: '', product: '', rating: 5, text: '', consent: false };
}
function remove(id) { reviews.value = reviews.value.filter(r => r.id !== id); message.value = writeStorage('shop-reviews', reviews.value) ? 'Ваш отзыв удалён из этого браузера.' : 'Отзыв скрыт на эту сессию. Не удалось обновить хранилище.'; }
</script>
<template><section class="page-head"><p class="eyebrow">Сообщество / Отзывы</p><h1>У вещей есть истории<span class="heading-dot">.</span></h1><p>О маленьких изменениях, которые делают каждый день приятнее.</p></section><p class="notice">Отзывы ниже — демонстрационные примеры, а не подтверждённые покупки. Ваш отзыв будет виден только в этом браузере.</p><div class="reviews-grid"><article v-for="r in all" :key="r.id" class="review-card"><div class="review-top"><span class="avatar">{{ r.name[0] }}</span><div><strong>{{ r.name }}</strong><small>{{ r.demo ? 'Демонстрационный отзыв' : 'Ваш локальный отзыв' }}</small></div><span class="review-stars" :aria-label="`${r.rating} из 5`">{{ '★'.repeat(r.rating) }}{{ '☆'.repeat(5-r.rating) }}</span></div><h2>{{ r.product }}</h2><p>{{ r.text }}</p><div class="review-bottom"><time :datetime="r.date">{{ r.date }}</time><button v-if="!r.demo" class="text-button" @click="remove(r.id)">Удалить отзыв</button><span v-else>Пример истории</span></div></article></div><section class="review-form-section"><div><p class="eyebrow">Ваш опыт важен</p><h2>Поделитесь<br>своей историей.</h2><p class="muted">Без регистрации и публикации.<br>Сохраняется только на вашем устройстве.</p></div><form class="profile-form" @submit.prevent="submit"><div class="form-two"><label>Ваше имя<input v-model="form.name" required minlength="2" maxlength="80" autocomplete="given-name"></label><label>Товар<input v-model="form.product" required maxlength="100" placeholder="Что выбрали?"></label></div><label>Ваша оценка<select v-model.number="form.rating"><option v-for="n in 5" :key="n" :value="n">{{ n }} из 5</option></select></label><label>Отзыв<textarea v-model="form.text" required minlength="15" maxlength="1000" rows="4" placeholder="Что вам понравилось? Что можно сделать лучше?"></textarea></label><label class="checkbox"><input v-model="form.consent" type="checkbox" required>Согласен сохранить имя и отзыв в этом браузере</label><p v-if="error" role="alert" class="field-error">{{ error }}</p><button class="button" type="submit">Сохранить отзыв ↗</button></form></section><p v-if="message" class="notice" role="status">{{ message }}</p></template>
