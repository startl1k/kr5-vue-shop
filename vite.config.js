import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  base: mode === "go" ? "/" : "/kr5-vue-shop/",
  ...(mode === "go"
    ? {
        define: { "import.meta.env.VITE_API_URL": JSON.stringify("/api") },
      }
    : {}),
}));
