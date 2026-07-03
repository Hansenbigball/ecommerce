<template>
  <div class="products-page">
    <!-- Filter Sidebar + Content -->
    <div class="layout">
      <!-- Sidebar Filter -->
      <aside class="sidebar">
        <h3>Filter</h3>

        <!-- Category -->
        <div class="filter-group">
          <h4>Category</h4>
          <label v-for="cat in categories" :key="cat" class="filter-item">
            <input type="checkbox" :value="cat" v-model="selectedCategories" />
            {{ cat }}
          </label>
        </div>

        <!-- Size -->
        <div class="filter-group">
          <h4>Size</h4>
          <div class="size-grid">
            <button
              v-for="size in sizes"
              :key="size"
              class="size-btn"
              :class="{ active: selectedSizes.includes(size) }"
              @click="toggleSize(size)"
            >
              {{ size }}
            </button>
          </div>
        </div>

        <!-- Color -->
        <div class="filter-group">
          <h4>Color</h4>
          <label v-for="color in colors" :key="color" class="filter-item">
            <input type="checkbox" :value="color" v-model="selectedColors" />
            {{ color }}
          </label>
        </div>

        <!-- Price -->
        <div class="filter-group">
          <h4>Price</h4>
          <label class="filter-item">
            <input type="checkbox" v-model="priceFilter.under200" />
            Under Rp200.000
          </label>
          <label class="filter-item">
            <input type="checkbox" v-model="priceFilter.under400" />
            Rp200.000 - Rp400.000
          </label>
          <label class="filter-item">
            <input type="checkbox" v-model="priceFilter.above400" />
            Above Rp400.000
          </label>
        </div>

        <button class="btn-reset" @click="resetFilters">Reset Filter</button>
      </aside>

      <!-- Product Content -->
      <div class="content">
        <!-- Search Bar -->
        <div class="search-bar">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search for items"
          />
        </div>

        <!-- Sort -->
        <div class="sort-bar">
          <span>{{ filteredProducts.length }} Products</span>
          <select v-model="sortBy">
            <option value="default">Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>

        <!-- Empty State -->
        <div class="empty-state" v-if="filteredProducts.length === 0">
          <div style="font-size: 64px; margin-bottom: 16px">🔍</div>
          <p>Product not found!</p>
          <span>Coba keyword lain atau reset filter</span>
          <button
            style="
              margin-top: 16px;
              padding: 10px 24px;
              background: #00a8a8;
              color: white;
              border: none;
              border-radius: 8px;
              cursor: pointer;
              font-size: 14px;
            "
            @click="resetFilters"
          >
            Reset Filter
          </button>
        </div>

        <!-- Product Grid -->
        <div class="product-grid" v-else>
          <div
            class="product-card"
            v-for="product in sortedProducts"
            :key="product.id"
            @click="goToDetail(product.id)"
          >
            <div class="product-img-wrap">
              <img :src="product.image" :alt="product.name" />
              <div class="product-actions">
                <button @click.stop="toggleWishlist(product)">
                  {{ isWishlisted(product.id) ? "❤️" : "🤍" }}
                </button>
                <button @click.stop="addToCart(product)">🛒</button>
              </div>
            </div>
            <div class="product-info">
              <p class="price">Rp{{ formatPrice(product.price) }}</p>
              <p class="name">{{ product.name }}</p>
              <p class="meta">{{ product.size }} • {{ product.color }}</p>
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
import { useRouter } from "vue-router";
import { db } from "../firebase/config";
import { useRoute } from "vue-router";
import { watch } from "vue";
import { ref as dbRef, onValue } from "firebase/database";

const store = useStore();
const router = useRouter();
const route = useRoute();
const allProducts = ref([]);

const searchQuery = ref(route.query.q || "");
const selectedCategories = ref([]);
const selectedSizes = ref([]);
const selectedColors = ref([]);
const sortBy = ref("default");
const priceFilter = ref({ under200: false, under400: false, above400: false });

const categories = [
  "Dress",
  "T-Shirts (Short Sleeves)",
  "Tank Tops",
  "Pants",
  "Jacket",
];
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const colors = ["Pink", "Purple", "Black", "Yellow", "Blue", "Green", "White"];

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

watch(
  () => route.query.q,
  (val) => {
    searchQuery.value = val || "";
  },
);

const filteredProducts = computed(() => {
  let result = allProducts.value;

  // Search
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  }

  // Category
  if (selectedCategories.value.length > 0) {
    result = result.filter((p) =>
      selectedCategories.value.includes(p.category),
    );
  }

  // Size
  if (selectedSizes.value.length > 0) {
    result = result.filter((p) => selectedSizes.value.includes(p.size));
  }

  // Color
  if (selectedColors.value.length > 0) {
    result = result.filter((p) => selectedColors.value.includes(p.color));
  }

  // Price
  const { under200, under400, above400 } = priceFilter.value;
  if (under200 || under400 || above400) {
    result = result.filter((p) => {
      const price = Number(p.price);
      if (under200 && price < 200000) return true;
      if (under400 && price >= 200000 && price <= 400000) return true;
      if (above400 && price > 400000) return true;
      return false;
    });
  }

  return result;
});

const sortedProducts = computed(() => {
  const list = [...filteredProducts.value];
  if (sortBy.value === "price-asc")
    return list.sort((a, b) => Number(a.price) - Number(b.price));
  if (sortBy.value === "price-desc")
    return list.sort((a, b) => Number(b.price) - Number(a.price));
  if (sortBy.value === "name")
    return list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
});

function resetFilters() {
  searchQuery.value = "";
  selectedCategories.value = [];
  selectedSizes.value = [];
  selectedColors.value = [];
  sortBy.value = "default";
  priceFilter.value = { under200: false, under400: false, above400: false };
}

function toggleSize(size) {
  const idx = selectedSizes.value.indexOf(size);
  if (idx >= 0) selectedSizes.value.splice(idx, 1);
  else selectedSizes.value.push(size);
}

function formatPrice(price) {
  return Number(price).toLocaleString("id-ID");
}

function goToDetail(id) {
  if (!store.getters.isLoggedIn) {
    router.push("/login");
    return;
  }
  router.push("/products/" + id);
}

function addToCart(product) {
  store.commit("ADD_TO_CART", product);
}

const wishlist = computed(() => store.state.wishlist);
function isWishlisted(id) {
  return wishlist.value.some((item) => item.id === id);
}
function toggleWishlist(product) {
  if (isWishlisted(product.id)) {
    store.commit("REMOVE_FROM_WISHLIST", product.id);
  } else {
    store.commit("ADD_TO_WISHLIST", product);
  }
}
</script>

<style scoped>
.products-page {
  min-height: 100vh;
  background: #f9f9f9;
}

.layout {
  display: flex;
  gap: 24px;
  padding: 24px 48px;
  max-width: 1200px;
  margin: 0 auto;
}

/* Sidebar */
.sidebar {
  width: 220px;
  flex-shrink: 0;
  background: white;
  border-radius: 10px;
  padding: 20px;
  border: 1px solid #eee;
  height: fit-content;
}
.sidebar h3 {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 16px 0;
}
.filter-group {
  margin-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 16px;
}
.filter-group h4 {
  font-size: 13px;
  font-weight: 700;
  margin: 0 0 10px 0;
  color: #333;
}
.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #555;
  margin-bottom: 6px;
  cursor: pointer;
}
.filter-item input[type="checkbox"] {
  accent-color: #00a8a8;
}
.size-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.size-btn {
  padding: 6px 4px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  font-size: 12px;
  cursor: pointer;
  text-align: center;
}
.size-btn.active {
  border-color: #00a8a8;
  color: #00a8a8;
  background: #e6f7f7;
}
.btn-reset {
  width: 100%;
  padding: 8px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  margin-top: 8px;
}
.btn-reset:hover {
  border-color: #00a8a8;
  color: #00a8a8;
}

/* Content */
.content {
  flex: 1;
}
.search-bar {
  margin-bottom: 16px;
}
.search-bar input {
  width: 100%;
  padding: 10px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  box-sizing: border-box;
}
.search-bar input:focus {
  outline: none;
  border-color: #00a8a8;
}
.sort-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 13px;
  color: #666;
}
.sort-bar select {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}

/* Product Grid */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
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
.product-img-wrap {
  position: relative;
  height: 180px;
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
  margin: 0 0 3px 0;
}
.name {
  font-size: 12px;
  color: #444;
  margin: 0 0 3px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta {
  font-size: 11px;
  color: #aaa;
  margin: 0;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #888;
}
.empty-state img {
  width: 180px;
  margin-bottom: 16px;
}
.empty-state p {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}
.empty-state span {
  font-size: 13px;
}
</style>
