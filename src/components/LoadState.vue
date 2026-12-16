<script setup>
defineProps({ loading: Boolean, error: { type: String, default: "" } });
defineEmits(["retry"]);
</script>
<template>
  <div v-if="loading" class="loading" role="status">
    <div class="skeleton"></div>
    <p>Загружаем товары…</p>
  </div>
  <div v-else-if="error" class="notice error" role="alert">
    <p>{{ error }}</p>
    <button class="button" @click="$emit('retry')">Повторить загрузку</button>
  </div>
  <slot v-else />
</template>
