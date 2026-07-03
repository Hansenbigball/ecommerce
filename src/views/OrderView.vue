<template>
  <div class="orders-page">
    <div class="container">
      <h1>My Orders</h1>

      <div v-if="orders.length === 0" class="empty">
        <div class="icon">📦</div>
        <h2>No Orders Yet</h2>
        <p>Your completed orders will appear here.</p>
      </div>

      <div v-else>
        <div
          class="order-card"
          v-for="order in orders"
          :key="order.id"
        >
          <div class="order-header">
            <div>
              <h3>Order #{{ order.id }}</h3>
              <p>{{ order.date }}</p>
            </div>

            <span class="status">
              Completed
            </span>
          </div>

          <div
            class="order-item"
            v-for="item in order.items"
            :key="item.id"
          >
            <img
              :src="item.image"
              :alt="item.name"
            />

            <div class="info">
              <p>{{ item.name }}</p>
              <small>
                Total items: {{ item.qty }}
              </small>
            </div>

            <strong>
              Rp{{ formatPrice(item.price) }}
            </strong>
          </div>

          <div class="total">
            Total:
            <strong>
              Rp{{ formatPrice(order.total) }}
            </strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useStore } from "vuex";

const store = useStore();

const orders = computed(
  () => store.state.orders
);

function formatPrice(price) {
  return Number(price).toLocaleString(
    "id-ID"
  );
}
</script>

<style scoped>
.orders-page {
  min-height: 100vh;
  background: #f9f9f9;
  padding: 32px 0;
}

.container {
  max-width: 900px;
  margin: auto;
  padding: 0 24px;
}

h1 {
  margin-bottom: 24px;
}

.empty {
  text-align: center;
  padding: 60px 0;
}

.icon {
  font-size: 64px;
}

.order-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid #eee;
}

.order-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}

.status {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  background: #e8f7ee;
  color: #1c8c4d;
  min-width: 90px;
  text-align: center;
  margin-bottom: 50px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.order-item img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
}

.info {
  flex: 1;
}

.total {
  margin-top: 16px;
  text-align: right;
  font-size: 16px;
}
</style>