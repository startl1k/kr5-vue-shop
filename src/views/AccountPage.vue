<script setup>
import { ref } from 'vue';
import { useShop } from '../stores/shop';
import { readStorage, writeStorage, removeStorage } from '../utils/storage';
const { count, favorites } = useShop();
const raw = readStorage('shop-profile', null);
const profile = ref(raw && typeof raw.name === 'string' && typeof raw.email === 'string' ? { name: raw.name, email: raw.email, city: typeof raw.city === 'string' ? raw.city : '' } : null);
const form = ref({ name: profile.value?.name || '', email: profile.value?.email || '', city: profile.value?.city || '', consent: false });
const message = ref('');
function save() {
  const data = { name: form.value.name.trim(), email: form.value.email.trim(), city: form.value.city.trim() };
  if (data.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || !form.value.consent) { message.value = 'Проверьте имя, e-mail и согласие на сохранение.'; return; }
  profile.value = data;
  message.value = writeStorage('shop-profile', data) ? 'Профиль сохранён на этом устройстве.' : 'Профиль доступен до перезагрузки: хранилище недоступно.';
}
function clear() { const removed = removeStorage('shop-profile'); profile.value = null; form.value = { name: '', email: '', city: '', consent: false }; message.value = removed ? 'Данные профиля удалены с устройства.' : 'Профиль сброшен в приложении. Проверьте данные сайта в настройках браузера.'; }
</script>
<template><section class="page-head"><p class="eyebrow">Ваше пространство / Личный кабинет</p><h1>{{ profile ? `Здравствуйте, ${profile.name}` : 'Здесь всё ваше' }}<span class="heading-dot">.</span></h1><p>Любимые вещи, корзина и немного информации о себе.</p></section><div class="account-layout"><aside class="account-card"><span class="profile-avatar">{{ profile?.name[0]?.toUpperCase() || 'т.' }}</span><h2>{{ profile?.name || 'Добро пожаловать' }}</h2><p>{{ profile?.email || 'Ваш локальный профиль' }}</p><RouterLink to="/cart">Корзина <span>{{ count }} →</span></RouterLink><RouterLink to="/favorites">Избранное <span>{{ favorites.length }} →</span></RouterLink><RouterLink to="/order">Подготовить заявку <span>↗</span></RouterLink></aside><section><p class="eyebrow">Личные данные</p><h2>Давайте познакомимся</h2><p class="notice">Демо-кабинет без пароля и серверной авторизации. Данные сохраняются только в браузере и не синхронизируются между устройствами. Не используйте общедоступный компьютер.</p><form class="profile-form" @submit.prevent="save"><label>Имя<input v-model="form.name" required minlength="2" maxlength="80" autocomplete="name"></label><label>E-mail<input v-model="form.email" required type="email" maxlength="150" autocomplete="email"></label><label>Город<input v-model="form.city" maxlength="100" autocomplete="address-level2" placeholder="Например, Москва"></label><label class="checkbox"><input v-model="form.consent" required type="checkbox">Разрешаю сохранить эти данные на этом устройстве</label><div class="actions"><button class="button" type="submit">Сохранить профиль ↗</button><button class="text-button" type="button" @click="clear">Удалить мои данные</button></div></form><p v-if="message" class="notice" role="status">{{ message }}</p></section></div></template>
