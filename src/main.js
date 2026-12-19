import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./assets/main.css";
import "./assets/brand.css";
import "./assets/storefront.css";
import "./assets/reference.css";
createApp(App).use(router).mount("#app");
