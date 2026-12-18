import { createRouter, createWebHashHistory } from "vue-router";
import HomePage from "../views/HomePage.vue";
import CatalogPage from "../views/CatalogPage.vue";
import ProductPage from "../views/ProductPage.vue";
import OrderPage from "../views/OrderPage.vue";
import CartPage from "../views/CartPage.vue";
import NotFoundPage from "../views/NotFoundPage.vue";
import AboutPage from "../views/AboutPage.vue";
import FaqPage from "../views/FaqPage.vue";
import ReviewsPage from "../views/ReviewsPage.vue";
import AccountPage from "../views/AccountPage.vue";
const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: "/", component: HomePage, meta: { title: "Главная" } },
    { path: "/catalog", component: CatalogPage, meta: { title: "Каталог" } },
    {
      path: "/catalog/:productId",
      component: ProductPage,
      meta: { title: "Товар" },
    },
    {
      path: "/favorites",
      component: CatalogPage,
      meta: { title: "Избранное" },
    },
    { path: "/order", component: OrderPage, meta: { title: "Заявка" } },
    { path: "/about", component: AboutPage, meta: { title: "О нас" } },
    { path: "/contacts", component: AboutPage, meta: { title: "Контакты" } },
    { path: "/services", component: AboutPage, meta: { title: "Услуги" } },
    { path: "/faq", component: FaqPage, meta: { title: "Частые вопросы" } },
    { path: "/reviews", component: ReviewsPage, meta: { title: "Отзывы" } },
    {
      path: "/account",
      component: AccountPage,
      meta: { title: "Личный кабинет" },
    },
    { path: "/cart", component: CartPage, meta: { title: "Корзина" } },
    {
      path: "/:pathMatch(.*)*",
      component: NotFoundPage,
      meta: { title: "404" },
    },
  ],
});
router.afterEach((to) => {
  document.title = `${to.meta.title} — ТИХО`;
});
export default router;
