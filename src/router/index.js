import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import LoginView from "../views/LoginView.vue";
import RegisterView from "../views/RegisterView.vue";
import ProfileView from "../views/ProfileView.vue";
import OrderView from "../views/OrderView.vue";
import ProductsView from "../views/ProductsView.vue";
import ProductDetailView from "../views/ProductDetailView.vue";
import CartView from "../views/CartView.vue";
import WishListView from "../views/WishListView.vue";
import { auth } from "../firebase/config";






const routes = [
  { path: "/", component: HomeView },
  { path: "/login", component: LoginView },
  { path: "/register", component: RegisterView },
  { path: "/profile", component: ProfileView, meta: { requiresAuth: true } },
  { path: "/order", component: OrderView, meta: { requiresAuth: true } },
  { path: "/products", component: ProductsView },
  {
    path: "/products/:id",
    component: ProductDetailView,
    meta: { requiresAuth: true },
  },
  { path: "/cart", component: CartView, meta: { requiresAuth: true } },
  { path: "/wishlist", component: WishListView, meta: { requiresAuth: true } },
  {
    path: "/order",
    component: () => import("../views/OrderView.vue"),
    meta: { requiresAuth: true },
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const user = auth.currentUser;
  if (to.meta.requiresAuth && !user) {
    next("/login");
  } else {
    next();
  }
});

export default router;
