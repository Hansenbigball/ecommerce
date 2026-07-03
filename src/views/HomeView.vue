<template>
  <div class="home">
    <!-- Hero Banner -->
    <section class="hero">
      <div class="hero-content">
        <h1>Ready to declutter<br />you closet?</h1>
        <button class="btn-shop" @click="$router.push('/products')">
          Shop Now
        </button>
      </div>
    </section>

    <!-- Popular Items -->
    <section class="section" >
      <div class="section-header">
        <h2>Popular Items</h2>
        <a @click="$router.push('/products')" style="cursor: pointer"
          >See all</a
        >
      </div>
      <div class="product-grid">
        <div
          class="product-card"
          v-for="product in popularItems"
          :key="'pop-' + product.id"
          @click="goToProduct(product.id)"
        >
          <div class="product-img-wrap">
            <img :src="product.image" :alt="product.name" />
            <div class="product-actions">
              <button @click.stop="toggleWishlist(product)">
                {{ isWishlisted(product.id) ? "❤️" : "🤍" }}
              </button>
              <button @click.stop="handleAddToCart(product)">🛒</button>
            </div>
          </div>
          <div class="product-info">
            <p class="price">Rp{{ formatPrice(product.price) }}</p>
            <p class="name">{{ product.name }}</p>
            <p class="meta">{{ product.size }} • {{ product.color }}</p>
          </div>
        </div>
        <div class="see-all-card" @click="$router.push('/products')">
          <p>See All<br />Product</p>
        </div>
      </div>
    </section>

    <!-- Shop by Brand -->
    <section class="section brand-section">
      <h2>Shop by brand</h2>
      <div class="brand-list">
        <span v-for="brand in brands" :key="brand" class="brand-chip">{{
          brand
        }}</span>
      </div>
    </section>

    <!-- New Product -->
    <section class="section">
      <div class="section-header">
        <h2>New Product</h2>
        <a @click="$router.push('/products')" style="cursor: pointer"
          >See all</a
        >
      </div>
      <div class="product-grid">
        <div
          class="product-card"
          v-for="product in newProducts"
          :key="'new-' + product.id"
          @click="goToProduct(product.id)"
        >
          <div class="product-img-wrap">
            <img :src="product.image" :alt="product.name" />
            <div class="product-actions">
              <button @click.stop="toggleWishlist(product)">
                {{ isWishlisted(product.id) ? "❤️" : "🤍" }}
              </button>
              <button @click.stop="handleAddToCart(product)">🛒</button>
            </div>
          </div>
          <div class="product-info">
            <p class="price">Rp{{ formatPrice(product.price) }}</p>
            <p class="name">{{ product.name }}</p>
            <p class="meta">{{ product.size }} • {{ product.color }}</p>
          </div>
        </div>
        <div class="see-all-card" @click="$router.push('/products')">
          <p>See All<br />New Product</p>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="footer-top">
        <div class="footer-brand">
          <div class="footer-logo">
            <svg
              width="28"
              height="28"
              viewBox="0 0 261.76 226.69"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M161.096 0L130.88 53.619 100.664 0H0l130.88 226.69L261.76 0z"
                fill="#fff"
              />
              <path
                d="M161.096 0L130.88 53.619 100.664 0H52.346l78.534 136.01L209.414 0z"
                fill="rgba(255,255,255,0.5)"
              />
            </svg>
            <span>Vintage</span>
          </div>
          <p class="footer-desc">
            Your trusted fashion marketplace. Find unique vintage pieces from
            sellers around the world.
          </p>
          <div class="footer-socials">
            <span>📘</span>
            <span>📸</span>
            <span>🐦</span>
            <span>▶️</span>
          </div>
        </div>

        <div class="footer-links">
          <div>
            <h4>Vintage</h4>
            <ul>
              <li>About us</li>
              <li>Sustainability</li>
              <li>Blog</li>
              <li>Advertising</li>
            </ul>
          </div>
          <div>
            <h4>Discover</h4>
            <ul>
              <li>How it works</li>
              <li>Best Sellers</li>
              <li>Bamboo</li>
              <li>New Arrivals</li>
            </ul>
          </div>
          <div>
            <h4>Help</h4>
            <ul>
              <li>Help center</li>
              <li>How to order</li>
              <li>Paying</li>
              <li>Trust & Safety</li>
              <li>Return Policy</li>
            </ul>
          </div>
          <div>
            <h4>Community</h4>
            <ul>
              <li>Forum</li>
              <li>Events</li>
              <li>Affiliates</li>
              <li>Newsletter</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <p>© 2024 Vintage. All rights reserved.</p>
        <div class="footer-bottom-links">
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
          <span>Cookie Policy</span>
        </div>
      </div>
    </footer>

    <!-- Login Required Modal -->
    <div
      class="modal-overlay"
      v-if="showLoginModal"
      @click.self="showLoginModal = false"
    >
      <div class="modal">
        <h3>Login Required</h3>
        <p>Kamu harus login dulu untuk melakukan ini.</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showLoginModal = false">
            Cancel
          </button>
          <button class="btn-confirm" @click="$router.push('/login')">
            Login
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import { db } from "../firebase/config";
import { ref as dbRef, onValue } from "firebase/database";

const store = useStore();
const router = useRouter();
const allProducts = ref([]);
const showLoginModal = ref(false);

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

const popularItems = computed(() => allProducts.value.slice(0, 5));
const newProducts = computed(() => allProducts.value.slice(-5));

const brands = [
  "Vans",
  "Bolton",
  "Mango",
  "Fashion",
  "Converse",
  "Sancho",
  "Nike",
  "Adidas",
  "Dixi",
  "Puma",
  "Zara",
  "Bershka",
  "American Eagle",
];

function formatPrice(price) {
  return Number(price).toLocaleString("id-ID");
}

// Klik produk — siapapun bisa lihat detail
function goToProduct(id) {
  if (!store.getters.isLoggedIn) {
    showLoginModal.value = true;
    return;
  }
  router.push("/products/" + id);
}

// Cart — harus login
function handleAddToCart(product) {
  if (!store.getters.isLoggedIn) {
    showLoginModal.value = true;
    return;
  }
  store.commit("ADD_TO_CART", product);
}

// Wishlist — harus login
const wishlist = computed(() => store.state.wishlist);
function isWishlisted(id) {
  return wishlist.value.some((item) => item.id === id);
}
function toggleWishlist(product) {
  if (!store.getters.isLoggedIn) {
    showLoginModal.value = true;
    return;
  }
  if (isWishlisted(product.id)) {
    store.commit("REMOVE_FROM_WISHLIST", product.id);
  } else {
    store.commit("ADD_TO_WISHLIST", product);
  }
}
</script>

<style scoped>
.home {
  font-family: sans-serif;
}

.hero {
  background: url("https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1400")
    center/cover no-repeat;
  height: 340px;
  display: flex;
  align-items: center;
  padding: 0 60px;
}
.hero-content {
  background: rgba(255, 255, 255, 0.88);
  padding: 24px 28px;
  border-radius: 10px;
  max-width: 260px;
}
.hero-content h1 {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 16px;
  line-height: 1.4;
}
.btn-shop {
  background: #00a8a8;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
}
.btn-shop:hover {
  background: #009090;
}

.section {
  padding: 32px 48px;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.section-header h2 {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
}
.section-header a {
  color: #00a8a8;
  text-decoration: none;
  font-size: 13px;
}

/* Product Grid - horizontal scroll */
.product-grid {
  display: flex;
  flex-direction: row;
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 8px;
  flex-wrap: nowrap;
}
.product-card {
  flex: 0 0 160px;
  width: 160px;
  background: white;
  border: 1px solid #eee;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s;
}
.product-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.product-img-wrap {
  position: relative;
  height: 160px;
  background: #f5f5f5;
}
.product-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.product-actions {
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}
.product-card:hover .product-actions {
  opacity: 1;
}
.product-actions button {
  background: white;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  cursor: pointer;
  font-size: 14px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}
.product-info {
  padding: 10px;
}
.price {
  font-weight: 700;
  font-size: 13px;
  color: #1a1a1a;
  margin: 0 0 2px 0;
}
.name {
  font-size: 12px;
  color: #444;
  margin: 0 0 2px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta {
  font-size: 11px;
  color: #aaa;
  margin: 0;
}

.see-all-card {
  flex: 0 0 120px;
  height: 210px;
  background: #e6f7f7;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00a8a8;
  font-weight: 600;
  font-size: 13px;
  text-align: center;
  cursor: pointer;
}

.brand-section {
  background: #f9f9f9;
}
.brand-section h2 {
  font-size: 18px;
  font-weight: 700;
  margin: 0 0 16px 0;
}
.brand-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.brand-chip {
  padding: 6px 16px;
  border: 1px solid #ddd;
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
  background: white;
}
.brand-chip:hover {
  border-color: #00a8a8;
  color: #00a8a8;
}

.footer {
  background: #00a8a8;
  color: white;
  padding: 48px 48px 0;
  max-width: 100%;
}

.footer-top {
  display: flex;
  gap: 48px;
  margin-bottom: 40px;
}

.footer-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
  margin-bottom: 32px;
}
.footer h4 {
  font-size: 14px;
  font-weight: 700;
  margin: 0 0 14px 0;
  letter-spacing: 0.5px;
}
.footer ul { list-style: none; padding: 0; margin: 0; }
.footer ul li {
  font-size: 13px; margin-bottom: 10px;
  opacity: 0.8; cursor: pointer;
}

.footer ul li:hover { opacity: 1; }
.footer-bottom {
  border-top: 1px solid rgba(255,255,255,0.2);
  padding: 16px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  opacity: 0.75;
}

.footer-brand {
  max-width: 260px;
  flex-shrink: 0;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 16px;
}
.footer-desc {
  font-size: 13px;
  opacity: 0.85;
  line-height: 1.6;
  margin-bottom: 20px;
}
.footer-socials {
  display: flex;
  gap: 12px;
  font-size: 20px;
  cursor: pointer;
}
.footer-links {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.footer-copy {
  text-align: center;
  font-size: 12px;
  opacity: 0.7;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
  padding-top: 16px;
  margin: 0;
}

/* Login Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.modal {
  background: white;
  border-radius: 12px;
  padding: 28px;
  width: 340px;
  max-width: 90%;
}
.modal h3 {
  font-size: 18px;
  font-weight: 700;
  margin: 0 0 8px 0;
}
.modal p {
  color: #666;
  font-size: 14px;
  margin-bottom: 20px;
}
.modal-actions {
  display: flex;
  gap: 10px;
}
.btn-cancel {
  flex: 1;
  padding: 10px;
  background: #f0f0f0;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}
.btn-confirm {
  flex: 1;
  padding: 10px;
  background: #00a8a8;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
}

.footer-bottom-links {
  display: flex;
  gap: 20px;
  cursor: pointer;
}
.footer-bottom-links span:hover { opacity: 1; text-decoration: underline; }
</style>
