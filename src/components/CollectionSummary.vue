<script setup>
import { computed, ref, watch } from "vue";
import {
  formatPrice,
  calculateDiscount,
  calculateFinalPrice,
  createProductSummary,
  getProductTitles,
  calculateTotalPrice,
  countAvailableProducts,
  calculateAveragePrice,
  getPreparedProducts,
  getCollectionExamples,
} from "../utils/coursework";
const props = defineProps({ products: { type: Array, required: true } });
const dialog = ref(null);
const examples = computed(() => getCollectionExamples(props.products));
const prepared = computed(() => getPreparedProducts(props.products));
watch(
  () => props.products,
  (products) => {
    if (!import.meta.env.DEV || !products.length) return;
    console.log(
      "Тип цены:",
      typeof products[0].price,
      "Тип наличия:",
      typeof products[0].isAvailable,
    );
    console.table(
      products.map(({ id, title, price, discountPercent, isAvailable }) => ({
        id,
        title,
        price,
        discountPercent,
        isAvailable,
      })),
    );
  },
  { immediate: true },
);
</script>
<template>
  <section
    v-if="products.length"
    class="section coursework-output"
    aria-label="Данные коллекции"
  >
    <h2>Коллекция в деталях</h2>
    <p data-testid="collection-summary">
      Всего товаров: {{ products.length }}. В наличии:
      {{ countAvailableProducts(products) }}. Стоимость всей коллекции без
      скидок: {{ formatPrice(calculateTotalPrice(products)) }}. Средняя цена без
      скидок: {{ formatPrice(calculateAveragePrice(products)) }}.
    </p>
    <details>
      <summary>Как подготовлены данные коллекции · практики 15–16</summary>
      <p>
        Пример расчёта: {{ formatPrice(2490) }} −
        {{ formatPrice(calculateDiscount(2490, 10)) }} (10%) =
        {{ formatPrice(calculateFinalPrice(2490, 10)) }}.
      </p>
      <h3>Названия товаров · map</h3>
      <p>{{ getProductTitles(products).join(", ") }}</p>
      <h3>Описание первого товара · функция с return</h3>
      <p>{{ createProductSummary(products[0]) }}</p>
      <h3>Доступные товары по возрастанию цены · filter и копия перед sort</h3>
      <ul>
        <li v-for="product in prepared" :key="product.id">
          {{ createProductSummary(product) }}
        </li>
      </ul>
      <h3>Обход for</h3>
      <p>{{ examples.titlesWithFor.join(", ") }}</p>
      <h3>Обход for...of</h3>
      <ul>
        <li
          v-for="(summary, index) in examples.summariesWithForOf"
          :key="index"
        >
          {{ summary }}
        </li>
      </ul>
      <h3>Обход forEach</h3>
      <ul>
        <li
          v-for="(status, index) in examples.statusesWithForEach"
          :key="index"
        >
          {{ status }}
        </li>
      </ul>
    </details>
    <button type="button" class="text-button" @click="dialog.showModal()">
      О проекте и безопасном выводе
    </button>
    <dialog
      ref="dialog"
      aria-labelledby="coursework-dialog-title"
      class="coursework-dialog"
      @click="
        (event) => {
          if (event.target === dialog) dialog.close();
        }
      "
    >
      <h2 id="coursework-dialog-title">Учебный магазин · КР4 + КР5</h2>
      <p>
        Компоненты Vue создают интерфейс из массива данных. Текст выводится
        через интерполяцию без v-html: строки из полей и хранилища не
        исполняются как HTML.
      </p>
      <p>
        Это демонстрация: реальных продаж, оплаты и доставки нет. В автономном
        режиме форма не передаёт контакты в сеть.
      </p>
      <form method="dialog"><button class="button">Закрыть</button></form>
    </dialog>
  </section>
</template>
<style scoped>
.coursework-output {
  overflow-wrap: anywhere;
}
.coursework-output details {
  margin-block: 1rem;
}
.coursework-output summary {
  cursor: pointer;
}
.coursework-output ul {
  padding-inline-start: 1.5rem;
}
.coursework-dialog {
  max-width: min(38rem, 90vw);
  max-height: 85dvh;
  overflow: auto;
  padding: 2rem;
  border: 1px solid currentColor;
  background: var(--bg, #faf8f4);
  color: var(--ink, #242d27);
}
.coursework-dialog::backdrop {
  background: rgb(0 0 0 / 50%);
}
</style>
