<script setup>
defineProps({ modelValue: { type: String, default: "" } });
const emit = defineEmits(["update:modelValue"]);
</script>
<template>
  <label class="search"
    >Поиск по названию<input
      type="search"
      placeholder="Например, настольная лампа"
      :value="modelValue"
      @input="emit('update:modelValue', $event.target.value)"
  /></label>
</template>
