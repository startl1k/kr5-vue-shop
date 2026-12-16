<script setup>
defineProps({
  id: { type: String, required: true },
  label: String,
  error: String,
});
</script>
<template>
  <div class="form-field">
    <label :for="id">{{ label }}</label
    ><slot
      :invalid="!!error"
      :describedby="error ? `${id}-error` : undefined"
    />
    <p v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</p>
  </div>
</template>
