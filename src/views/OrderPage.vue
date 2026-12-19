<script setup>
import { ref, reactive, watch, computed } from "vue";
import { useRoute } from "vue-router";
import { useProducts } from "../composables/useProducts";
import { useShop } from "../stores/shop";
import { readStorage, writeStorage, removeStorage } from "../utils/storage";
import { validateForm } from "../utils/formValidation";
import { useFormValidation } from "../composables/useFormValidation";
import { submitOrder } from "../api/ordersApi";
import { usesServer } from "../api/config";
import { totals, money, productPrice } from "../utils/productUtils";
import FormField from "../components/FormField.vue";
import LoadState from "../components/LoadState.vue";
const route = useRoute(),
  { cart, promo, clearCart } = useShop();
const { products, loading, error, load } = useProducts();
const defaults = () => ({
  name: "",
  email: "",
  phone: "",
  productId: "",
  comment: "",
  address: "",
  agreement: false,
});
const initial = defaults(),
  saved = readStorage("shop-draft", {});
for (const key of ["name", "email", "phone", "productId", "comment", "address"])
  if (typeof saved?.[key] === "string") initial[key] = saved[key];
const form = reactive(initial),
  serverErrors = ref({}),
  sending = ref(false),
  success = ref(""),
  sendError = ref(""),
  saveDraft = ref(false),
  draftMessage = ref("");
const orderItems = computed(() =>
  cart.value
    .map((row) => ({
      ...row,
      product: products.value.find((p) => p.id === row.id),
    }))
    .filter((row) => row.product?.isAvailable),
);
const orderTotals = computed(() => totals(orderItems.value, promo.value));
const cartAvailable = computed(() =>
  cart.value.some((item) =>
    products.value.some((p) => p.id === item.id && p.isAvailable),
  ),
);
function validateOrder() {
  const result = validateForm(form);
  if (
    form.productId &&
    (form.productId === "cart"
      ? !cartAvailable.value
      : !["question", ...products.value.map((p) => String(p.id))].includes(
          form.productId,
        ))
  )
    result.productId = "Выберите доступную тему заявки.";
  return result;
}
const {
  errors: clientErrors,
  touch,
  check,
  reset,
} = useFormValidation(validateOrder, { product: "productId" });
const errors = computed(() => ({
  ...clientErrors.value,
  ...serverErrors.value,
}));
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
    sendError.value = "";
    serverErrors.value = {};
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
  reset();
  serverErrors.value = {};
  draftMessage.value = "Черновик очищен.";
}
async function submit() {
  if (sending.value) return;
  if (!check()) return;
  sending.value = true;
  success.value = "";
  sendError.value = "";
  try {
    const isCartOrder = form.productId === "cart";
    const result = await submitOrder({
      ...form,
      ...(usesServer && form.productId === "cart"
        ? {
            cart: cart.value.filter((item) =>
              products.value.some((p) => p.id === item.id && p.isAvailable),
            ),
          }
        : {}),
    });
    if (isCartOrder) clearCart();
    saveDraft.value = false;
    removeStorage("shop-draft");
    Object.assign(form, defaults());
    reset();
    draftMessage.value = "";
    success.value = usesServer
      ? `Заявка ${result.id} успешно подготовлена сервером. Это учебный ответ: контакты не сохранены, заказ не создан.`
      : `Заявка ${result.id} успешно подготовлена. Это имитация: данные никуда не отправлены.`;
  } catch (e) {
    if (e.fields) serverErrors.value = e.fields;
    sendError.value = e.message;
  } finally {
    sending.value = false;
  }
}
const fields = [
  {
    id: "name",
    label: "Имя *",
    type: "text",
    autocomplete: "name",
    placeholder: "Например, Александр",
  },
  {
    id: "email",
    label: "E-mail *",
    type: "email",
    autocomplete: "email",
    placeholder: "Например, name@example.com",
  },
  {
    id: "phone",
    label: "Телефон *",
    type: "tel",
    autocomplete: "tel",
    placeholder: "Например, +7 (999) 123-45-67",
  },
];
</script>
<template>
  <section class="page-head">
    <p class="eyebrow">Следующий шаг / Заявка</p>
    <h1>Давайте начнём<br />с хороших вещей.</h1>
    <p v-if="usesServer">
      Учебная заявка: контакты отправляются локальному Go-серверу для проверки,
      но не сохраняются. Оплата не выполняется.
    </p>
    <p v-else>Учебная заявка: без оплаты и передачи данных на сервер.</p>
  </section>
  <div class="order-layout">
    <form
      class="order-form"
      novalidate
      @submit.prevent="submit"
      @focusout="touch"
      @change="touch"
    >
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
            :maxlength="f.id === 'name' ? 80 : f.id === 'email' ? 150 : 30"
            :placeholder="f.placeholder"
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
              <option value="">
                Выберите товар или тему, например «Вопрос о магазине»
              </option>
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
          v-if="form.productId === 'cart'"
          id="address"
          label="Адрес доставки *"
          :error="errors.address"
          v-slot="field"
        >
          <input
            id="address"
            v-model="form.address"
            autocomplete="street-address"
            placeholder="Например, г. Москва, ул. Примерная, д. 1, кв. 10"
            maxlength="300"
            required
            :aria-invalid="field.invalid"
            :aria-describedby="field.describedby"
          /> </FormField
        ><FormField
          id="comment"
          label="Комментарий"
          :error="errors.comment"
          v-slot="field"
        >
          <textarea
            id="comment"
            v-model="form.comment"
            placeholder="Например, подскажите, когда настольная лампа появится в наличии?"
            rows="4"
            maxlength="1000"
            :aria-invalid="field.invalid"
            :aria-describedby="field.describedby"
          ></textarea></FormField
        ><label class="checkbox"
          ><input
            id="agreement"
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
            {{
              sending ? "Подготовка…" : "Подготовить заявку ↗"
            }}</button><button
            type="button"
            class="text-button"
            @click="clearDraft"
          >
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
      <section
        v-if="form.productId === 'cart' && orderItems.length"
        aria-label="Итог заказа"
        class="order-summary"
      >
        <h2>Ваш заказ</h2>
        <p v-for="item in orderItems" :key="item.id">
          {{ item.product.title }} × {{ item.quantity }} —
          {{ money(productPrice(item.product) * item.quantity) }}
        </p>
        <p>Товары со скидками: {{ money(orderTotals.subtotal) }}</p>
        <p>
          Промокод {{ promo || "не применён" }}: −{{
            money(orderTotals.discount)
          }}
        </p>
        <p>Доставка: бесплатно (учебная)</p>
        <p>
          <strong>Итого: {{ money(orderTotals.total) }}</strong>
        </p>
      </section>
      <p class="eyebrow">Как это работает</p>
      <h2>Без спешки.<br />Без оплаты.</h2>
      <p>
        Выберите товар, оставьте контакты и проверьте форму. Приложение
        подготовит демонстрационный номер заявки.
      </p>
      <p>
        {{
          usesServer
            ? "Контакты проверяются локальным сервером без сохранения."
            : "Контакты не передаются на сервер."
        }}
        После успешной заявки на корзину она очищается. Заявка на отдельный
        товар или вопрос не изменяет корзину.
      </p>
      <RouterLink to="/cart">Открыть корзину →</RouterLink>
    </aside>
  </div>
</template>
