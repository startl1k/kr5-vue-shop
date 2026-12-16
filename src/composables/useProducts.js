import { ref, onMounted, onBeforeUnmount } from "vue";
import { getProducts } from "../api/productsApi";
export function useProducts() {
  const products = ref([]),
    loading = ref(true),
    error = ref("");
  let controller;
  async function load() {
    controller?.abort();
    const current = (controller = new AbortController());
    loading.value = true;
    error.value = "";
    try {
      const data = await getProducts({ signal: current.signal });
      if (!current.signal.aborted) products.value = data;
    } catch (e) {
      if (!current.signal.aborted) error.value = e.message;
    } finally {
      if (!current.signal.aborted) loading.value = false;
    }
  }
  onMounted(load);
  onBeforeUnmount(() => controller?.abort());
  return { products, loading, error, load };
}
