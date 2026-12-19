<script setup>
import { ref } from "vue";
import { useShop } from "../stores/shop";
import { readStorage, writeStorage, removeStorage } from "../utils/storage";
import { validateProfile } from "../utils/formValidation";
import { useFormValidation } from "../composables/useFormValidation";
import FormField from "../components/FormField.vue";
const { count, favorites } = useShop();
const raw = readStorage("shop-profile", null);
const profile = ref(
  raw && typeof raw.name === "string" && typeof raw.email === "string"
    ? {
        name: raw.name,
        email: raw.email,
        city: typeof raw.city === "string" ? raw.city : "",
      }
    : null,
);
const form = ref({
  name: profile.value?.name || "",
  email: profile.value?.email || "",
  city: profile.value?.city || "",
  consent: false,
});
const message = ref("");
const { errors, touch, check, reset } = useFormValidation(() =>
  validateProfile(form.value),
);
function save() {
  message.value = "";
  if (!check()) return;
  const data = {
    name: form.value.name.trim(),
    email: form.value.email.trim(),
    city: form.value.city.trim(),
  };
  profile.value = data;
  message.value = writeStorage("shop-profile", data)
    ? "Профиль сохранён на этом устройстве."
    : "Профиль доступен до перезагрузки: хранилище недоступно.";
}
function clear() {
  const removed = removeStorage("shop-profile");
  profile.value = null;
  form.value = { name: "", email: "", city: "", consent: false };
  reset();
  message.value = removed
    ? "Данные профиля удалены с устройства."
    : "Профиль сброшен в приложении. Проверьте данные сайта в настройках браузера.";
}
const fields = [
  {
    id: "name",
    label: "Имя",
    type: "text",
    autocomplete: "name",
    placeholder: "Например, Александр",
    max: 80,
    required: true,
  },
  {
    id: "email",
    label: "E-mail",
    type: "email",
    autocomplete: "email",
    placeholder: "Например, name@example.com",
    max: 150,
    required: true,
  },
  {
    id: "city",
    label: "Город",
    type: "text",
    autocomplete: "address-level2",
    placeholder: "Например, Москва",
    max: 100,
    required: false,
  },
];
</script>
<template>
  <section class="page-head">
    <p class="eyebrow">Ваше пространство / Личный кабинет</p>
    <h1>
      {{ profile ? `Здравствуйте, ${profile.name}` : "Здесь всё ваше"
      }}<span class="heading-dot">.</span>
    </h1>
    <p>Любимые вещи, корзина и немного информации о себе.</p>
  </section>
  <div class="account-layout">
    <aside class="account-card">
      <span class="profile-avatar">{{
        profile?.name[0]?.toUpperCase() || "т."
      }}</span>
      <h2>{{ profile?.name || "Добро пожаловать" }}</h2>
      <p>{{ profile?.email || "Ваш локальный профиль" }}</p>
      <RouterLink to="/cart"
        >Корзина <span>{{ count }} →</span></RouterLink
      ><RouterLink to="/favorites"
        >Избранное <span>{{ favorites.length }} →</span></RouterLink
      ><RouterLink to="/order">Подготовить заявку <span>↗</span></RouterLink>
    </aside>
    <section>
      <p class="eyebrow">Личные данные</p>
      <h2>Давайте познакомимся</h2>
      <p class="notice">
        Демо-кабинет без пароля и серверной авторизации. Данные сохраняются
        только в браузере и не синхронизируются между устройствами. Не
        используйте общедоступный компьютер.
      </p>
      <p class="muted">Имя и e-mail обязательны. Город можно не указывать.</p>
      <form
        class="profile-form"
        novalidate
        @submit.prevent="save"
        @focusout="touch"
        @change="touch"
      >
        <FormField
          v-for="f in fields"
          :key="f.id"
          :id="f.id"
          :label="f.label"
          :error="errors[f.id]"
          v-slot="field"
        >
          <input
            :id="f.id"
            v-model="form[f.id]"
            :type="f.type"
            :required="f.required"
            :maxlength="f.max"
            :autocomplete="f.autocomplete"
            :placeholder="f.placeholder"
            :aria-invalid="field.invalid"
            :aria-describedby="field.describedby"
          />
        </FormField>
        <label class="checkbox"
          ><input
            id="consent"
            v-model="form.consent"
            required
            type="checkbox"
            :aria-invalid="!!errors.consent"
            :aria-describedby="errors.consent ? 'consent-error' : undefined"
          />Разрешаю сохранить эти данные на этом устройстве</label
        >
        <p v-if="errors.consent" id="consent-error" class="field-error">
          {{ errors.consent }}
        </p>
        <p v-if="Object.keys(errors).length" class="field-error" role="alert">
          Исправьте отмеченные поля.
        </p>
        <div class="actions">
          <button class="button" type="submit">Сохранить профиль ↗</button
          ><button class="text-button" type="button" @click="clear">
            Удалить мои данные
          </button>
        </div>
      </form>
      <p v-if="message" class="notice" role="status">{{ message }}</p>
    </section>
  </div>
</template>
