<script setup>
import { ref, reactive, watch, computed } from "vue";
import { useRoute } from "vue-router";
import { useProducts } from "../composables/useProducts";
import { useShop } from "../stores/shop";
import { readStorage, writeStorage, removeStorage } from "../utils/storage";
import { validateForm } from "../utils/formValidation";
import { submitOrder } from "../api/ordersApi";
import FormField from "../components/FormField.vue";
import LoadState from "../components/LoadState.vue";
const route = useRoute(),
  { cart } = useShop();
const { products, loading, error, load } = useProducts();
const defaults = () => ({
  name: "",
  email: "",
  phone: "",
  productId: "",
  comment: "",
  agreement: false,
});
const initial = defaults(),
  saved = readStorage("shop-draft", {});
for (const key of ["name", "email", "phone", "productId", "comment"])
  if (typeof saved?.[key] === "string") initial[key] = saved[key];
const form = reactive(initial),
  errors = ref({}),
  sending = ref(false),
  success = ref(""),
  sendError = ref(""),
  saveDraft = ref(false),
  draftMessage = ref("");
const cartAvailable = computed(() =>
  cart.value.some((item) =>
    products.value.some((p) => p.id === item.id && p.isAvailable),
  ),
);
watch(
  () => route.query.product,
  (value) => {
    if (typeof value === "string") form.productId = value;
  },
  { immediate: true },
);
watch(
  form,
  () => {
    success.value = "";
    if (saveDraft.value) persistDraft();
  },
  { flush: "sync" },
);
function persistDraft() {
  const { agreement, ...draft } = form;
  draftMessage.value = writeStorage("shop-draft", draft)
    ? "Черновик сохранён в этом браузере."
    : "Хранилище недоступно: черновик не сохранён.";
}
watch(
  saveDraft,
  (value) => {
    if (value) persistDraft();
    else {
      removeStorage("shop-draft");
      draftMessage.value = "Сохранение выключено.";
    }
  },
  { flush: "sync" },
);
function clearDraft() {
  saveDraft.value = false;
  removeStorage("shop-draft");
  Object.assign(form, defaults());
  errors.value = {};
  draftMessage.value = "Черновик очищен.";
}
async function submit() {
  if (sending.value) return;
  errors.value = validateForm(form);
  if (
    form.productId === "cart"
      ? !cartAvailable.value
      : !["question", ...products.value.map((p) => String(p.id))].includes(
          form.productId,
        )
  )
    errors.value.productId = "Выберите доступную тему заявки.";
  if (Object.keys(errors.value).length) return;
  sending.value = true;
  success.value = "";
  sendError.value = "";
  try {
    const result = await submitOrder({ ...form });
    saveDraft.value = false;
    removeStorage("shop-draft");
    Object.assign(form, defaults());
    draftMessage.value = "";
    success.value = `Заявка ${result.id} успешно подготовлена. Это имитация: данные никуда не отправлены.`;
  } catch (e) {
    sendError.value = e.message;
  } finally {
    sending.value = false;
  }
}
const fields = [
  { id: "name", label: "Имя *", type: "text", autocomplete: "name" },
  { id: "email", label: "E-mail *", type: "email", autocomplete: "email" },
  { id: "phone", label: "Телефон *", type: "tel", autocomplete: "tel" },
];
</script>
<template>
  <section class="page-head">
    <p class="eyebrow">Следующий шаг / Заявка</p>
    <h1>Давайте начнём<br />с хороших вещей.</h1>
    <p>Учебная заявка: без оплаты и передачи данных на сервер.</p>
  </section>
  <div class="order-layout">
    <form class="order-form" novalidate @submit.prevent="submit">
      <fieldset :disabled="sending">
        <legend class="sr-only">Контактные данные и заявка</legend>
        <FormField
          v-for="f in fields"
          :key="f.id"
          :id="f.id"
          :label="f.label"
          :error="errors[f.id]"
          v-slot="field"
          ><input
            :id="f.id"
            v-model="form[f.id]"
            :type="f.type"
            :autocomplete="f.autocomplete"
            :aria-invalid="field.invalid"
            :aria-describedby="field.describedby"
            required /></FormField
        ><LoadState :loading="loading" :error="error" @retry="load"
          ><FormField
            id="product"
            label="Товар или тема заявки *"
            :error="errors.productId"
            v-slot="field"
            ><select
              id="product"
              v-model="form.productId"
              :aria-invalid="field.invalid"
              :aria-describedby="field.describedby"
              required
            >
              <option value="">Выберите тему</option>
              <option value="question">Вопрос о магазине</option>
              <option v-if="cartAvailable" value="cart">
                Товары из корзины
              </option>
              <option
                v-for="product in products"
                :key="product.id"
                :value="String(product.id)"
              >
                {{ product.title
                }}{{ product.isAvailable ? "" : " — уточнить поступление" }}
              </option>
            </select></FormField
          ></LoadState
        ><FormField
          id="comment"
          label="Комментарий"
          :error="errors.comment"
          v-slot="field"
        >
          <textarea
            id="comment"
            v-model="form.comment"
            rows="4"
            maxlength="1000"
            :aria-invalid="field.invalid"
            :aria-describedby="field.describedby"
          ></textarea></FormField
        ><label class="checkbox"
          ><input
            v-model="form.agreement"
            type="checkbox"
            :aria-invalid="!!errors.agreement"
            :aria-describedby="errors.agreement ? 'agreement-error' : undefined"
            required
          />Согласен на обработку данных в рамках учебной демонстрации *</label
        >
        <p v-if="errors.agreement" id="agreement-error" class="field-error">
          {{ errors.agreement }}
        </p>
        <label class="checkbox"
          ><input v-model="saveDraft" type="checkbox" />Сохранять черновик на
          этом устройстве</label
        >
        <p class="muted">
          Черновик содержит контакты. Не включайте на чужом устройстве. Согласие
          не сохраняется.
        </p>
        <div class="actions">
          <button class="button" type="submit" :disabled="loading || !!error">
            {{ sending ? "Подготовка…" : "Подготовить заявку ↗" }}</button
          ><button type="button" class="text-button" @click="clearDraft">
            Очистить черновик
          </button>
        </div>
      </fieldset>
      <p v-if="Object.keys(errors).length" role="alert" class="field-error">
        Исправьте отмеченные поля.
      </p>
      <p role="status">{{ draftMessage }}</p>
      <p v-if="success" class="notice" role="status">{{ success }}</p>
      <p v-if="sendError" role="alert" class="notice error">{{ sendError }}</p>
    </form>
    <aside class="order-aside">
      <p class="eyebrow">Как это работает</p>
      <h2>Без спешки.<br />Без оплаты.</h2>
      <p>
        Выберите товар, оставьте контакты и проверьте форму. Приложение
        подготовит демонстрационный номер заявки.
      </p>
      <p>
        Контакты не передаются на сервер. Корзина остаётся у вас — её можно
        изменить в любой момент.
      </p>
      <RouterLink to="/cart">Открыть корзину →</RouterLink>
    </aside>
  </div>
</template>
