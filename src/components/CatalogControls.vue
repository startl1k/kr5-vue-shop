<script setup>
import SearchInput from "./SearchInput.vue";
import { categories } from "../utils/productUtils";
defineProps({ modelValue: { type: Object, required: true } });
const emit = defineEmits(["update:modelValue", "reset"]);
</script>
<template>
  <div class="controls">
    <SearchInput
      :model-value="modelValue.search"
      @update:model-value="
        emit('update:modelValue', { ...modelValue, search: $event })
      "
    />
    <div class="control-field">
      <label for="category">Категория</label>
      <select
        id="category"
        :value="modelValue.category"
        @change="
          emit('update:modelValue', {
            ...modelValue,
            category: $event.target.value,
          })
        "
      >
        <option value="">Все категории</option>
        <option v-for="(label, id) in categories" :key="id" :value="id">
          {{ label }}
        </option>
      </select>
    </div>
    <div class="control-field">
      <label for="sort">Сортировка</label>
      <select
        id="sort"
        :value="modelValue.sort"
        @change="
          emit('update:modelValue', {
            ...modelValue,
            sort: $event.target.value,
          })
        "
      >
        <option value="default">По умолчанию</option>
        <option value="price-asc">Сначала дешевле</option>
        <option value="price-desc">Сначала дороже</option>
        <option value="title">По названию</option>
      </select>
    </div>
    <fieldset class="price-filter"><legend>Цена, ₽</legend><div class="price-inputs"><label>От<input type="number" min="0" inputmode="numeric" :value="modelValue.minPrice" placeholder="0" @input="emit('update:modelValue', { ...modelValue, minPrice: $event.target.value })"></label><label>До<input type="number" min="0" inputmode="numeric" :value="modelValue.maxPrice" placeholder="Любая" @input="emit('update:modelValue', { ...modelValue, maxPrice: $event.target.value })"></label></div></fieldset>
    <label class="checkbox"
      ><input
        type="checkbox"
        :checked="modelValue.available"
        @change="
          emit('update:modelValue', {
            ...modelValue,
            available: $event.target.checked,
          })
        "
      />Только в наличии</label
    >
    <button class="text-button" @click="emit('reset')">Сбросить</button>
  </div>
</template>
