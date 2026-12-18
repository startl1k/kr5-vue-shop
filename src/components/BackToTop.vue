<script setup>
import { onMounted, onBeforeUnmount, ref } from "vue";

const visible = ref(false);
function updateVisibility() {
  visible.value = window.scrollY > 400;
}
function scrollToTop() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
}
onMounted(() => {
  updateVisibility();
  window.addEventListener("scroll", updateVisibility, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener("scroll", updateVisibility));
</script>

<template>
  <button
    v-if="visible"
    type="button"
    class="back-to-top"
    aria-label="Вернуться наверх"
    title="Вернуться наверх"
    @click="scrollToTop"
  >
    <span aria-hidden="true">↑</span>
  </button>
</template>

<style scoped>
.back-to-top {
  position: fixed;
  right: max(20px, env(safe-area-inset-right));
  bottom: max(20px, env(safe-area-inset-bottom));
  z-index: 40;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  box-shadow: 0 4px 16px rgb(0 0 0 / 18%);
  font-size: 25px;
  line-height: 1;
  cursor: pointer;
}
.back-to-top:hover { filter: brightness(1.12); }
.back-to-top:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 4px;
}
</style>
