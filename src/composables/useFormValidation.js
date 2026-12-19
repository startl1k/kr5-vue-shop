import { computed, reactive, ref } from "vue";

// Show errors after leaving a field or trying to submit, then update as they type.
export function useFormValidation(validate, fieldMap = {}) {
  const touched = reactive({});
  const submitted = ref(false);
  const errors = computed(() => {
    const all = validate();
    return Object.fromEntries(
      Object.entries(all).filter(([key]) => submitted.value || touched[key]),
    );
  });
  function touch(event) {
    const id = event.target.id;
    if (id) touched[fieldMap[id] || id] = true;
  }
  function check() {
    submitted.value = true;
    return Object.keys(validate()).length === 0;
  }
  function reset() {
    submitted.value = false;
    for (const key of Object.keys(touched)) delete touched[key];
  }
  return { errors, touch, check, reset };
}
