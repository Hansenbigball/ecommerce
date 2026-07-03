<template>
  <header class="navbar">
    <!-- Logo -->
    <div class="logo" @click="$router.push('/')">
      <svg width="22" height="22" viewBox="0 0 261.76 226.69" xmlns="http://www.w3.org/2000/svg">
        <path d="M161.096 0L130.88 53.619 100.664 0H0l130.88 226.69L261.76 0z" fill="#41b883"/>
        <path d="M161.096 0L130.88 53.619 100.664 0H52.346l78.534 136.01L209.414 0z" fill="#34495e"/>
      </svg>
      <span class="logo-text">Vintage</span>
    </div>

    <!-- Search -->
    <div class="search">
      <span class="search-icon">🔍</span>
      <input
        type="text"
        placeholder="Search for items"
        v-model="searchQuery"
        @keyup.enter="handleSearch"
      />
    </div>

    <!-- Guest State -->
    <template v-if="!isLoggedIn">
      <div class="menu">
        <RouterLink to="/login" class="btn-login">Login</RouterLink>
        <RouterLink to="/register" class="btn-signup">Sign Up</RouterLink>
      </div>
    </template>

    <!-- Logged-in State -->
    <template v-else>
      <div class="nav-icons">
        <RouterLink to="/cart" class="icon-btn">
          <span class="icon">🛒</span>
          <span class="badge cart-badge" v-if="cartCount > 0">{{ cartCount }}</span>
        </RouterLink>
        <RouterLink to="/wishlist" class="icon-btn">
          <span class="icon">🤍</span>
          <span class="badge wishlist-badge" v-if="wishlistCount > 0">{{ wishlistCount }}</span>
        </RouterLink>
        <div class="user" ref="userMenuRef">
          <button class="avatar-btn" @click="toggleMenu">
            <img v-if="userAvatar" :src="userAvatar" class="avatar-img" alt="avatar" />
            <span v-else class="avatar-fallback">👤</span>
            <span class="chevron">▾</span>
          </button>
          <transition name="fade">
            <div class="dropdown-menu" v-if="showMenu">
              <RouterLink to="/profile" class="dropdown-item" @click="showMenu = false">
                👤 Profile
              </RouterLink>
              <RouterLink to="/order" class="dropdown-item" @click="showMenu = false">
                📋 Order
              </RouterLink>
              <button class="dropdown-item logout" @click="openLogout">
                🚪 Logout
              </button>
            </div>
          </transition>
        </div>
      </div>
    </template>

    <!-- Language -->
    <div class="language">
      <select v-model="selectedLang">
        <option>EN</option>
        <option>ID</option>
      </select>
    </div>

    <LogoutModal
      :show="showLogout"
      @close="showLogout = false"
      @confirm="onLogoutConfirm"
    />
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { useStore } from "vuex";
import LogoutModal from "./LogoutModal.vue";

const store = useStore();
const router = useRouter();
const showMenu = ref(false);
const showLogout = ref(false);
const searchQuery = ref("");
const selectedLang = ref("EN");
const userMenuRef = ref(null);

const isLoggedIn = computed(() => store.getters.isLoggedIn);
const cartCount = computed(() => store.getters.cartCount ?? 0);
const wishlistCount = computed(() => store.getters.wishlistCount ?? 0);
const userAvatar = computed(() => {
  const uid = store.getters.currentUser?.uid;
  return uid ? localStorage.getItem("avatarUrl_" + uid) : null;
});

function toggleMenu() { showMenu.value = !showMenu.value; }
function openLogout() { showLogout.value = true; showMenu.value = false; }

async function onLogoutConfirm() {
  showLogout.value = false;
  await store.dispatch("logout");
  router.push("/login");
}

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push("/products?q=" + encodeURIComponent(searchQuery.value.trim()));
    searchQuery.value = "";
  }
}

function handleClickOutside(e) {
  if (userMenuRef.value && !userMenuRef.value.contains(e.target)) {
    showMenu.value = false;
  }
}
onMounted(() => document.addEventListener("click", handleClickOutside));
onUnmounted(() => document.removeEventListener("click", handleClickOutside));
</script>

<style scoped>
.navbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 32px;
  height: 64px;
  background: white;
  border-bottom: 1px solid #e8e8e8;
  position: sticky;
  top: 0;
  z-index: 30;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  flex-shrink: 0;
  text-decoration: none;
}
.logo-text {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
}

.search {
  flex: 1;
  position: relative;
  max-width: 800px;
}
.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  color: #aaa;
  pointer-events: none;
}
.search input {
  width: 100%;
  padding: 9px 12px 9px 36px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
  background: #f8f8f8;
  transition: border 0.2s, background 0.2s;
}
.search input:focus {
  border-color: #00a8a8;
  background: white;
}

.menu {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
.btn-login {
  padding: 8px 20px;
  border: 1.5px solid #00a8a8;
  border-radius: 6px;
  color: #00a8a8;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  background: white;
  transition: background 0.2s;
}
.btn-login:hover { background: #f0fafa; }
.btn-signup {
  padding: 8px 20px;
  background: #00a8a8;
  color: white;
  border-radius: 6px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  border: none;
  transition: background 0.2s;
}
.btn-signup:hover { background: #009090; }

.nav-icons {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  margin-left: 80px;
}
.icon-btn {
  position: relative;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 8px;
  text-decoration: none;
  border-radius: 8px;
  transition: background 0.2s;
}
.icon-btn:hover { background: #f5f5f5; }
.icon { font-size: 20px; }
.badge {
  position: absolute;
  top: 2px; right: 2px;
  min-width: 16px; height: 16px;
  border-radius: 50%;
  font-size: 10px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  color: white;
}
.cart-badge { background: #00a8a8; }
.wishlist-badge { background: #e74c3c; }

.user { position: relative; }
.avatar-btn {
  display: flex; align-items: center; gap: 4px;
  background: transparent; border: none;
  cursor: pointer; padding: 6px 8px;
  border-radius: 8px; transition: background 0.2s;
}
.avatar-btn:hover { background: #f5f5f5; }
.avatar-img {
  width: 30px; height: 30px;
  border-radius: 50%; object-fit: cover;
  border: 2px solid #00a8a8;
}
.avatar-fallback { font-size: 22px; }
.chevron { font-size: 11px; color: #888; }

.dropdown-menu {
  position: absolute; right: 0; top: calc(100% + 6px);
  background: white; border: 1px solid #e8e8e8;
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  border-radius: 10px; min-width: 160px;
  padding: 6px 0; z-index: 50;
}
.dropdown-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 16px; text-decoration: none;
  color: #333; font-size: 14px;
  background: transparent; border: none;
  width: 100%; text-align: left; cursor: pointer;
}
.dropdown-item:hover { background: #f6f6f6; }
.dropdown-item.logout { color: #d9534f; }

.language select {
  border: 1px solid #e0e0e0;
  background: #f8f8f8;
  cursor: pointer; font-size: 13px;
  color: #333; padding: 6px 8px;
  border-radius: 6px; outline: none;
  flex-shrink: 0;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>