import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import store from "./store";
import { auth } from "./firebase/config";
import { onAuthStateChanged } from "firebase/auth";

let appMounted = false;

onAuthStateChanged(auth, (user) => {
  store.dispatch("setUser", user);

  if (!appMounted) {
    createApp(App).use(router).use(store).mount("#app");
    appMounted = true;
  }
});