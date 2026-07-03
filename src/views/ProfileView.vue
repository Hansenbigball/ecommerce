<template>
  <div class="profile-page">
    <div class="container">
      <div class="profile-layout">
        <!-- Sidebar -->
        <aside class="sidebar">
          <div class="avatar-section">
            <div class="avatar-wrap">
              <img
                v-if="avatarUrl"
                :src="avatarUrl"
                class="avatar-img"
                alt="avatar"
              />
              <div v-else class="avatar">{{ userInitial }}</div>
              <label class="avatar-edit" title="Change photo">
                📷
                <input
                  type="file"
                  accept="image/*"
                  @change="handleAvatarChange"
                  hidden
                />
              </label>
            </div>
            <p class="username">{{ displayName }}</p>
            <p class="email">{{ userEmail }}</p>
          </div>

          <nav class="side-nav">
            <button
              class="nav-item"
              :class="{ active: activeTab === 'profile' }"
              @click="activeTab = 'profile'"
            >
              👤 Profile
            </button>
            <button
              class="nav-item"
              :class="{ active: activeTab === 'orders' }"
              @click="activeTab = 'orders'"
            >
              📋 Transaction History
            </button>
          </nav>
        </aside>

        <!-- Content -->
        <div class="content">
          <!-- Profile Tab -->
          <div v-if="activeTab === 'profile'">
            <h2>My Profile</h2>
            <div class="form-card">
              <div class="field">
                <label>Full Name</label>
                <input v-model="form.fullName" type="text" />
              </div>
              <div class="field">
                <label>Username</label>
                <input v-model="form.username" type="text" />
              </div>
              <div class="field">
                <label>Email</label>
                <input v-model="form.email" type="email" disabled />
              </div>
              <div class="field">
                <label>Phone</label>
                <input
                  v-model="form.phone"
                  type="text"
                  placeholder="Enter your phone number"
                />
              </div>
              <div class="field">
                <label>Address</label>
                <textarea
                  v-model="form.address"
                  placeholder="Enter your address"
                  rows="3"
                ></textarea>
              </div>
              <p class="success-msg" v-if="saved">✅ Profile updated!</p>
              <button class="btn-save" @click="saveProfile">
                Save Changes
              </button>
            </div>
          </div>

          <!-- Transaction History Tab -->
          <div v-if="activeTab === 'orders'">
            <h2>Transaction History</h2>

            <!-- Empty -->
            <div class="empty-state" v-if="orders.length === 0">
              <div class="empty-icon">📦</div>
              <p>No transactions yet</p>
              <span>Your order history will appear here</span>
              <button class="btn-shop" @click="$router.push('/products')">
                Shop Now
              </button>
            </div>

            <!-- Order List -->
            <div v-else>
              <div class="order-card" v-for="order in orders" :key="order.id">
                <div class="order-header">
                  <span class="order-id">Order #{{ order.id }}</span>
                  <span class="order-date">{{ order.date }}</span>
                  <span class="order-status" :class="order.status">
                    {{ order.status }}
                  </span>
                </div>
                <div class="order-items">
                  <div
                    class="order-item"
                    v-for="item in order.items"
                    :key="item.id"
                  >
                    <img :src="item.image" :alt="item.name" />
                    <div>
                      <p class="item-name">{{ item.name }}</p>
                      <p class="item-meta">
                        {{ item.size }} • {{ item.color }}
                      </p>
                    </div>
                    <p class="item-price">Rp{{ formatPrice(item.price) }}</p>
                  </div>
                </div>
                <div class="order-footer">
                  <span
                    >Total:
                    <strong>Rp{{ formatPrice(order.total) }}</strong></span
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useStore } from "vuex";
import { db } from "../firebase/config";
import { ref as dbRef, get, set } from "firebase/database";

const store = useStore();
const activeTab = ref("profile");
const saved = ref(false);
const avatarUrl = ref(null);
const orders = ref([]);

const currentUser = computed(() => store.getters.currentUser);
const displayName = computed(() => currentUser.value?.displayName || "User");
const userEmail = computed(() => currentUser.value?.email || "");
const userInitial = computed(() => displayName.value.charAt(0).toUpperCase());

const form = ref({
  fullName: "",
  username: "",
  email: "",
  phone: "",
  address: "",
});

onMounted(async () => {
  if (currentUser.value) {
    form.value.email = currentUser.value.email || "";
    form.value.username = currentUser.value.displayName || "";

    const savedAvatar = localStorage.getItem("avatarUrl_" + currentUser.value.uid);
    if (savedAvatar) avatarUrl.value = savedAvatar;

    const snap = await get(dbRef(db, "users/" + currentUser.value.uid));
    if (snap.exists()) {
      const data = snap.val();
      form.value.fullName = data.fullName || "";
      form.value.username = data.username || "";
      form.value.phone = data.phone || "";
      form.value.address = data.address || "";
    }
  }
});

function handleAvatarChange(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    avatarUrl.value = ev.target.result;
    localStorage.setItem("avatarUrl_" + currentUser.value?.uid, ev.target.result);
  };
  reader.readAsDataURL(file);
}

async function saveProfile() {
  if (!currentUser.value) return;
  await set(dbRef(db, "users/" + currentUser.value.uid), {
    fullName: form.value.fullName,
    username: form.value.username,
    email: form.value.email,
    phone: form.value.phone,
    address: form.value.address,
  });
  saved.value = true;
  setTimeout(() => (saved.value = false), 2500);
}

function formatPrice(price) {
  return Number(price).toLocaleString("id-ID");
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #f9f9f9;
  padding: 32px 0;
}
.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 48px;
}
.profile-layout {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

/* Sidebar */
.sidebar {
  width: 240px;
  flex-shrink: 0;
  background: white;
  border-radius: 12px;
  border: 1px solid #eee;
  padding: 24px;
}
.avatar-section {
  text-align: center;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}
.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #00a8a8;
  color: white;
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
}

.avatar-wrap {
  position: relative;
  width: 64px;
  margin: 0 auto 12px;
}
.avatar-img {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #00a8a8;
}
.avatar-edit {
  position: absolute;
  bottom: 0;
  right: -4px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 50%;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12px;
}
.avatar-edit:hover { background: #f0fafa; }

.username {
  font-size: 15px;
  font-weight: 700;
  margin: 0 0 4px 0;
}
.email {
  font-size: 12px;
  color: #888;
  margin: 0;
}
.side-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  background: transparent;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  text-align: left;
  color: #555;
}
.nav-item:hover {
  background: #f5f5f5;
}
.nav-item.active {
  background: #e6f7f7;
  color: #00a8a8;
  font-weight: 600;
}

/* Content */
.content {
  flex: 1;
}
.content h2 {
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 20px 0;
}

/* Form */
.form-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #eee;
  padding: 24px;
}
.field {
  margin-bottom: 16px;
}
.field label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
  color: #333;
}
.field input,
.field textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  box-sizing: border-box;
  font-family: inherit;
}
.field input:focus,
.field textarea:focus {
  outline: none;
  border-color: #00a8a8;
}
.field input:disabled {
  background: #f5f5f5;
  color: #aaa;
}
.success-msg {
  color: #00a8a8;
  font-size: 13px;
  margin-bottom: 12px;
}
.btn-save {
  background: #00a8a8;
  color: white;
  border: none;
  padding: 12px 28px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.btn-save:hover {
  background: #009090;
}

/* Orders */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  border: 1px solid #eee;
}
.empty-icon {
  font-size: 56px;
  margin-bottom: 12px;
}
.empty-state p {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}
.empty-state span {
  font-size: 13px;
  color: #888;
  display: block;
  margin-bottom: 20px;
}
.btn-shop {
  background: #00a8a8;
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.order-card {
  background: white;
  border: 1px solid #eee;
  border-radius: 10px;
  margin-bottom: 16px;
  overflow: hidden;
}
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
}
.order-id {
  font-weight: 700;
}
.order-date {
  color: #888;
}
.order-status {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}
.order-status.delivered {
  background: #e6f7f7;
  color: #00a8a8;
}
.order-status.pending {
  background: #fff8e6;
  color: #f0a500;
}
.order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f9f9f9;
}
.order-item img {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 6px;
}
.item-name {
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 3px 0;
}
.item-meta {
  font-size: 12px;
  color: #888;
  margin: 0;
}
.item-price {
  font-size: 13px;
  font-weight: 700;
  margin-left: auto;
}
.order-footer {
  padding: 10px 16px;
  text-align: right;
  font-size: 13px;
  color: #555;
  background: #fafafa;
}
</style>
