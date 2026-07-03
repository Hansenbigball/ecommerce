<template>
  <div class="wishlist-page">
    <div class="container">
      <h1>My Wishlist</h1>

      <!-- Empty -->
      <div class="empty-state" v-if="wishlist.length === 0">
        <div class="empty-icon">🤍</div>
        <h2>Your wishlist is empty</h2>
        <p>Save your favorite items here!</p>
        <button class="btn-shop" @click="$router.push('/products')">
          Shop Now
        </button>
        <div class="other-section">
          <h3>Other Products</h3>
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

      <!-- Wishlist Grid -->
      <div class="wishlist-grid" v-else>
        <div
          class="product-card"
          v-for="product in wishlist"
          :key="product.id"
        >
          <div class="product-img-wrap" @click="$router.push('/products/' + product.id)">
            <img :src="product.image" :alt="product.name" />
            <button class="btn-remove-wish" @click.stop="removeWishlist(product.id)">
              ❤️
            </button>
          </div>
          <div class="product-info">
            <p class="price">Rp{{ formatPrice(product.price) }}</p>
            <p class="name">{{ product.name }}</p>
            <p class="meta">{{ product.size }} • {{ product.color }}</p>
            <button class="btn-cart" @click="addToCart(product)">
              🛒 Add to Cart
            </button>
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
import { ref as dbRef, onValue } from "firebase/database";

const store = useStore();
const allProducts = ref([]);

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

const wishlist = computed(() => store.state.wishlist);
const otherProducts = computed(() => allProducts.value.slice(0, 4));

function removeWishlist(id) {
  store.commit("REMOVE_FROM_WISHLIST", id);
}

function addToCart(product) {
  store.commit("ADD_TO_CART", product);
}

function formatPrice(price) {
  return Number(price).toLocaleString("id-ID");
}
</script>

<style scoped>
.wishlist-page {
  min-height: 100vh;
  background: #f9f9f9;
  padding: 32px 0;
}
.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 48px;
}
h1 {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 24px;
}

/* Empty */
.empty-state {
  text-align: center;
  padding: 40px 0;
}
.empty-icon { font-size: 64px; margin-bottom: 16px; }
.empty-state h2 { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
.empty-state p { color: #888; font-size: 14px; margin-bottom: 20px; }
.btn-shop {
  background: #00a8a8;
  color: white;
  border: none;
  padding: 12px 28px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 40px;
}

/* Wishlist Grid */
.wishlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}
.product-card {
  background: white;
  border: 1px solid #eee;
  border-radius: 10px;
  overflow: hidden;
  transition: box-shadow 0.2s;
}
.product-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
.product-img-wrap {
  position: relative;
  height: 200px;
  background: #f5f5f5;
  cursor: pointer;
}
.product-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.btn-remove-wish {
  position: absolute;
  top: 8px;
  right: 8px;
  background: white;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
}
.product-info { padding: 12px; }
.price { font-weight: 700; font-size: 14px; margin: 0 0 4px 0; }
.name {
  font-size: 13px;
  color: #444;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta { font-size: 12px; color: #aaa; margin: 0 0 10px 0; }
.btn-cart {
  width: 100%;
  padding: 8px;
  background: #00a8a8;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.btn-cart:hover { background: #009090; }

/* Other Products */
.other-section { margin-top: 40px; text-align: left; }
.other-section h3 { font-size: 16px; font-weight: 700; margin-bottom: 16px; }
.other-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.card-img { height: 150px; background: #f5f5f5; }
.card-img img { width: 100%; height: 100%; object-fit: cover; }
.card-info { padding: 10px; }
.card-price { font-weight: 700; font-size: 13px; margin: 0 0 3px 0; }
.card-name {
  font-size: 12px; color: #444; margin: 0 0 3px 0;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.card-meta { font-size: 11px; color: #aaa; margin: 0; }
</style>