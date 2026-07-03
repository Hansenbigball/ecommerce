import { createStore } from "vuex";
import { auth } from "../firebase/config";
import { signOut } from "firebase/auth";

export default createStore({
  state: {
    user: null,
    cart: [],
    wishlist: [],
    orders: []
  },

  mutations: {
    SET_USER(state, user) {
      state.user = user;
    },
    ADD_TO_CART(state, product) {
      const existing = state.cart.find((item) => item.id === product.id);

      if (existing) {
        if (existing.qty >= product.stock) {
          return;
        }

        existing.qty += 1;
      } else {
        if (product.stock <= 0) {
          return;
        }

        state.cart.push({
          ...product,
          qty: 1,
        });
      }
    },

    INCREASE_QTY(state, index) {
      state.cart[index].qty = (state.cart[index].qty || 1) + 1;
    },
    DECREASE_QTY(state, index) {
      if (state.cart[index].qty > 1) {
        state.cart[index].qty -= 1;
      }
    },
    REMOVE_FROM_CART(state, productId) {
      state.cart = state.cart.filter((item) => item.id !== productId);
    },
    REMOVE_FROM_CART_BY_INDEX(state, index) {
      state.cart.splice(index, 1);
    },
    CLEAR_CART(state) {
      state.cart = [];
    },
    ADD_TO_WISHLIST(state, product) {
      state.wishlist.push(product);
    },
    REMOVE_FROM_WISHLIST(state, productId) {
      state.wishlist = state.wishlist.filter((item) => item.id !== productId);
    },
    ADD_ORDER(state, order){
      state.orders.push(order);
    }
  },

  actions: {
    setUser({ commit }, user) {
      commit("SET_USER", user);
    },
    async logout({ commit }) {
      await signOut(auth);
      commit("SET_USER", null);
    },
  },

  getters: {
    isLoggedIn: (state) => !!state.user,
    currentUser: (state) => state.user,
    cartCount: (state) =>
      state.cart.reduce((sum, item) => sum + (item.qty || 1), 0),
    wishlistCount: (state) => state.wishlist.length,
  },
});
