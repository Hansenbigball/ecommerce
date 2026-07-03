<template>
  <div class="detail-page" v-if="product">
    <div class="container">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <RouterLink to="/">Home</RouterLink> /
        <RouterLink to="/products">Products</RouterLink> /
        <span>{{ product.name }}</span>
      </div>

      <!-- Main Detail -->
      <div class="detail-layout">
        <!-- Image -->
        <div class="image-section">
          <img :src="product.image" :alt="product.name" class="main-img" />
        </div>

        <!-- Info -->
        <div class="info-section">
          <span class="category-badge">{{ product.category }}</span>
          <h1>{{ product.name }}</h1>
          <p class="price">Rp{{ formatPrice(product.price) }}</p>
          <p class="desc">{{ product.description }}</p>

          <div class="meta-row">
            <div class="meta-item">
              <span class="label">Color</span>
              <span class="value">{{ product.color }}</span>
            </div>
            <div class="meta-item">
              <span class="label">Size</span>
              <span class="value">{{ product.size }}</span>
            </div>
            <div class="meta-item">
              <span class="label">Stock</span>
              <span class="value" :class="{ 'low-stock': product.stock <= 3 }">
                {{ product.stock || 0 }} left
              </span>
            </div>
          </div>

          <!-- Quantity -->
          <div class="quantity-row">
            <span class="label">Quantity</span>
            <div class="qty-control">
              <button @click="qty > 1 ? qty-- : null">−</button>
              <span>{{ qty }}</span>
              <button @click="qty < product.stock ? qty++ : null">+</button>
            </div>
          </div>

          <!-- Actions -->
          <div class="actions">
            <button class="btn-wishlist" @click="toggleWishlist">
              {{ isWishlisted ? "❤️ Wishlisted" : "🤍 Wishlist" }}
            </button>
            <button
              class="btn-cart"
              @click="handleAddToCart"
              :disabled="!product.stock || product.stock <= 0"
            >
              {{
                !product.stock || product.stock <= 0
                  ? "Out of Stock"
                  : "🛒 Add to Cart"
              }}
            </button>
          </div>

          <!-- Success message -->
          <div class="success-msg" v-if="addedMsg">✅ {{ addedMsg }}</div>
        </div>
      </div>

      <!-- Other Products -->
      <div class="other-section">
        <h2>Other Products</h2>
        <div class="other-grid">
          <div
            class="product-card"
            v-for="p in otherProducts"
            :key="p.id"
            @click="$router.push('/products/' + p.id)"
          >
            <div class="card-img">
              <img :src="p.image" :alt="p.name" />
            </div>
            <div class="card-info">
              <p class="card-price">Rp{{ formatPrice(p.price) }}</p>
              <p class="card-name">{{ p.name }}</p>
              <p class="card-meta">{{ p.size }} • {{ p.color }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Loading -->
  <div class="loading" v-else>
    <p>Loading...</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import { useStore } from "vuex";
import { db } from "../firebase/config";
import { ref as dbRef, onValue } from "firebase/database";

const route = useRoute();
const router = useRouter();
const store = useStore();

const allProducts = ref([]);
const qty = ref(1);
const addedMsg = ref("");

onMounted(() => {
  const productsRef = dbRef(db, "products");
  onValue(productsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      allProducts.value = Object.entries(data).map(([id, val]) => ({
        id,
        ...val,
      }));
    }
  });
});

const product = computed(() =>
  allProducts.value.find((p) => p.id === route.params.id),
);

const otherProducts = computed(() =>
  allProducts.value.filter((p) => p.id !== route.params.id).slice(0, 4),
);

const wishlist = computed(() => store.state.wishlist);
const isWishlisted = computed(() =>
  wishlist.value.some((item) => item.id === route.params.id),
);

function toggleWishlist() {
  if (!store.getters.isLoggedIn) {
    router.push("/login");
    return;
  }
  if (isWishlisted.value) {
    store.commit("REMOVE_FROM_WISHLIST", route.params.id);
  } else {
    store.commit("ADD_TO_WISHLIST", product.value);
  }
}

function handleAddToCart() {
  if (!store.getters.isLoggedIn) {
    router.push("/login");
    return;
  }

  const existingInCart = store.state.cart.find((item) => item.id === product.value.id);
  const currentCartQty = existingInCart ? existingInCart.qty : 0;
  const totalAfterAdd = currentCartQty + qty.value;

  if (totalAfterAdd > product.value.stock) {
    const remaining = product.value.stock - currentCartQty;
    addedMsg.value = remaining > 0
      ? `Hanya bisa tambah ${remaining} lagi (stock terbatas)!`
      : `Stock sudah penuh di cart kamu!`;
    setTimeout(() => (addedMsg.value = ""), 2500);
    return;
  }

  for (let i = 0; i < qty.value; i++) {
    store.commit("ADD_TO_CART", product.value);
  }
  addedMsg.value = `${qty.value} item added to cart!`;
  qty.value = 1;
  setTimeout(() => (addedMsg.value = ""), 2500);
}

function formatPrice(price) {
  return Number(price).toLocaleString("id-ID");
}

watch(
  () => route.params.id,
  () => {
    qty.value = 1;
    addedMsg.value = "";
  },
);
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: #f9f9f9;
  padding: 24px 0;
}
.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 48px;
}

/* Breadcrumb */
.breadcrumb {
  font-size: 13px;
  color: #888;
  margin-bottom: 24px;
}
.breadcrumb a {
  color: #00a8a8;
  text-decoration: none;
}
.breadcrumb a:hover {
  text-decoration: underline;
}

/* Detail Layout */
.detail-layout {
  display: flex;
  gap: 40px;
  background: white;
  border-radius: 12px;
  padding: 32px;
  border: 1px solid #eee;
  margin-bottom: 40px;
}

/* Image */
.image-section {
  flex: 1;
  max-width: 420px;
}
.main-img {
  width: 100%;
  border-radius: 10px;
  object-fit: cover;
  max-height: 460px;
}

/* Info */
.info-section {
  flex: 1;
}
.category-badge {
  display: inline-block;
  background: #e6f7f7;
  color: #00a8a8;
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 20px;
  margin-bottom: 12px;
}
h1 {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: #1a1a1a;
}
.price {
  font-size: 22px;
  font-weight: 700;
  color: #00a8a8;
  margin: 0 0 16px 0;
}
.desc {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
}

/* Meta */
.meta-row {
  display: flex;
  gap: 24px;
  margin-bottom: 20px;
  padding: 16px;
  background: #f9f9f9;
  border-radius: 8px;
}
.meta-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.label {
  font-size: 11px;
  color: #aaa;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.value {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

/* Quantity */
.quantity-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}
.qty-control {
  display: flex;
  align-items: center;
  gap: 0;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}
.qty-control button {
  width: 36px;
  height: 36px;
  background: #f5f5f5;
  border: none;
  font-size: 18px;
  cursor: pointer;
}
.qty-control button:hover {
  background: #e8e8e8;
}
.qty-control span {
  padding: 0 20px;
  font-size: 15px;
  font-weight: 600;
}

/* Actions */
.actions {
  display: flex;
  gap: 12px;
}
.btn-wishlist {
  flex: 1;
  padding: 12px;
  border: 1px solid #00a8a8;
  background: white;
  color: #00a8a8;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.btn-wishlist:hover {
  background: #f0fafa;
}
.btn-cart {
  flex: 1;
  padding: 12px;
  background: #00a8a8;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.btn-cart:hover {
  background: #009090;
}

.low-stock { color: #d9534f; }
.btn-cart:disabled { background: #aaa; cursor: not-allowed; }

.success-msg {
  margin-top: 12px;
  padding: 10px 14px;
  background: #e6f7f7;
  color: #00a8a8;
  border-radius: 6px;
  font-size: 13px;
}

/* Other Products */
.other-section h2 {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
}
.other-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.product-card {
  background: white;
  border: 1px solid #eee;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s;
}
.product-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}
.card-img {
  height: 160px;
  background: #f5f5f5;
}
.card-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.card-info {
  padding: 10px;
}
.card-price {
  font-weight: 700;
  font-size: 13px;
  margin: 0 0 3px 0;
}
.card-name {
  font-size: 12px;
  color: #444;
  margin: 0 0 3px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.card-meta {
  font-size: 11px;
  color: #aaa;
  margin: 0;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  color: #888;
}
</style>
