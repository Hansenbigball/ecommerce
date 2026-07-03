<template>
  <div class="cart-page">
    <div class="container">
      <h1>Cart</h1>

      <!-- Empty Cart -->
      <div class="empty-cart" v-if="cart.length === 0">
        <div class="empty-icon">🛒</div>
        <h2>Your cart is still empty</h2>
        <p>Find your favorite items and add them to cart!</p>
        <button class="btn-shop" @click="$router.push('/products')">
          Shop Product
        </button>
        <!-- Other Products -->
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

      <!-- Cart Items -->
      <div class="cart-layout" v-else>
        <div class="cart-items">
          <div
            class="cart-item"
            v-for="(item, index) in cart"
            :key="index"
          >
            <img :src="item.image" :alt="item.name" class="item-img" />
            <div class="item-info">
              <p class="item-name">{{ item.name }}</p>
              <p class="item-meta">{{ item.size }} • {{ item.color }}</p>
              <p class="item-shipping">
                Shipping: Rp{{ formatPrice(item.shipping) }}
              </p>
            </div>
            <div class="item-right">
              <p class="item-price">Rp{{ formatPrice(item.price) }}</p>
              <div class="qty-control">
                <button @click="decreaseQty(index)">−</button>
                <span>{{ item.qty || 1 }}</span>
                <button @click="increaseQty(index)">+</button>
              </div>
              <button class="btn-remove" @click="removeItem(index)">
                🗑️ Remove
              </button>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="summary">
          <h3>Order Summary</h3>
          <div class="summary-row">
            <span>Subtotal ({{ totalItems }} items)</span>
            <span>Rp{{ formatPrice(subtotal) }}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>Rp{{ formatPrice(totalShipping) }}</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-row total">
            <span>Total</span>
            <span>Rp{{ formatPrice(grandTotal) }}</span>
          </div>
          <button class="btn-checkout" @click="handleCheckout">
            Checkout
          </button>
        </div>
      </div>
    </div>

    <!-- Order Confirmation Modal -->
    <div class="modal-overlay" v-if="showConfirm" @click.self="showConfirm = false">
      <div class="modal">
        <h3>Order Confirmation</h3>
        <p>Are you sure want to order these items?</p>
        <div class="modal-summary">
          <div class="summary-row">
            <span>Total Items</span>
            <span>{{ totalItems }}</span>
          </div>
          <div class="summary-row">
            <span>Total Payment</span>
            <span>Rp{{ formatPrice(grandTotal) }}</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showConfirm = false">Cancel</button>
          <button class="btn-confirm" @click="confirmOrder">Confirm Order</button>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div class="modal-overlay" v-if="showSuccess">
      <div class="modal success-modal">
        <div class="success-icon">📦</div>
        <h3>Order Placed!</h3>
        <p>Your order has been confirmed. Thank you for shopping at Vintage!</p>
        <button class="btn-confirm" @click="goHome">Back to Home</button>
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
const showConfirm = ref(false);
const showSuccess = ref(false);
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

const cart = computed(() => store.state.cart);
const otherProducts = computed(() => allProducts.value.slice(0, 4));

const totalItems = computed(() =>
  cart.value.reduce((sum, item) => sum + (item.qty || 1), 0)
);

const subtotal = computed(() =>
  cart.value.reduce(
    (sum, item) => sum + Number(item.price) * (item.qty || 1),
    0
  )
);

const totalShipping = computed(() =>
  cart.value.reduce(
    (sum, item) => sum + Number(item.shipping || 0) * (item.qty || 1),
    0
  )
);

const grandTotal = computed(() => subtotal.value + totalShipping.value);

function formatPrice(price) {
  return Number(price).toLocaleString("id-ID");
}

function increaseQty(index) {
  store.commit("INCREASE_QTY", index);
}

function decreaseQty(index) {
  store.commit("DECREASE_QTY", index);
}

function removeItem(index) {
  store.commit("REMOVE_FROM_CART_BY_INDEX", index);
}

function handleCheckout() {
  showConfirm.value = true;
}

function confirmOrder() {
  const order = {
    id: Date.now(),
    date: new Date().toLocaleString("id-ID"),
    items: [...cart.value],
    total: grandTotal.value,
  };

  store.commit("ADD_ORDER", order);

  showConfirm.value = false;
  showSuccess.value = true;

  store.commit("CLEAR_CART");
}

function goHome() {
  showSuccess.value = false;
  router.push("/");
}
</script>

<style scoped>
.cart-page {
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

/* Empty Cart */
.empty-cart {
  text-align: center;
  padding: 40px 0;
}
.empty-icon { font-size: 64px; margin-bottom: 16px; }
.empty-cart h2 { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
.empty-cart p { color: #888; font-size: 14px; margin-bottom: 20px; }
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

/* Cart Layout */
.cart-layout {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}
.cart-items { flex: 1; }

.cart-item {
  display: flex;
  gap: 16px;
  background: white;
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 12px;
  align-items: center;
}
.item-img {
  width: 90px;
  height: 90px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}
.item-info { flex: 1; }
.item-name { font-size: 14px; font-weight: 600; margin: 0 0 4px 0; }
.item-meta { font-size: 12px; color: #888; margin: 0 0 4px 0; }
.item-shipping { font-size: 12px; color: #aaa; margin: 0; }

.item-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}
.item-price { font-size: 15px; font-weight: 700; color: #00a8a8; margin: 0; }
.qty-control {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;
}
.qty-control button {
  width: 30px;
  height: 30px;
  background: #f5f5f5;
  border: none;
  font-size: 16px;
  cursor: pointer;
}
.qty-control span {
  padding: 0 12px;
  font-size: 14px;
  font-weight: 600;
}
.btn-remove {
  background: none;
  border: none;
  color: #d9534f;
  font-size: 12px;
  cursor: pointer;
}

/* Summary */
.summary {
  width: 280px;
  flex-shrink: 0;
  background: white;
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 20px;
}
.summary h3 { font-size: 16px; font-weight: 700; margin: 0 0 16px 0; }
.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #555;
  margin-bottom: 10px;
}
.summary-divider {
  border-top: 1px solid #eee;
  margin: 12px 0;
}
.summary-row.total {
  font-size: 15px;
  font-weight: 700;
  color: #1a1a1a;
}
.btn-checkout {
  width: 100%;
  padding: 12px;
  background: #00a8a8;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 12px;
}
.btn-checkout:hover { background: #009090; }

/* Other Products */
.other-section { margin-top: 40px; text-align: left; }
.other-section h3 { font-size: 16px; font-weight: 700; margin-bottom: 16px; }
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
}
.product-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
.card-img { height: 150px; background: #f5f5f5; }
.card-img img { width: 100%; height: 100%; object-fit: cover; }
.card-info { padding: 10px; }
.card-price { font-weight: 700; font-size: 13px; margin: 0 0 3px 0; }
.card-name {
  font-size: 12px; color: #444; margin: 0 0 3px 0;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.card-meta { font-size: 11px; color: #aaa; margin: 0; }

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.modal {
  background: white;
  border-radius: 12px;
  padding: 28px;
  width: 380px;
  max-width: 90%;
}
.modal h3 { font-size: 18px; font-weight: 700; margin: 0 0 8px 0; }
.modal p { color: #666; font-size: 14px; margin-bottom: 16px; }
.modal-summary {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 20px;
}
.modal-actions { display: flex; gap: 10px; }
.btn-cancel {
  flex: 1; padding: 10px;
  background: #f0f0f0; border: none;
  border-radius: 8px; cursor: pointer; font-size: 14px;
}
.btn-confirm {
  flex: 1; padding: 10px;
  background: #00a8a8; color: white;
  border: none; border-radius: 8px;
  cursor: pointer; font-size: 14px; font-weight: 600;
}

/* Success Modal */
.success-modal { text-align: center; }
.success-icon { font-size: 56px; margin-bottom: 12px; }
</style>