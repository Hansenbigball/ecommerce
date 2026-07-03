<template>
  <div class="overlay" v-if="show" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3>Logout</h3>
        <button class="close" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">Are you sure want to logout from vintage?</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">Close</button>
        <button class="btn btn-danger" @click="$emit('confirm')">Logout</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  show: Boolean,
});
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}
.modal {
  background: white;
  border-radius: 8px;
  width: 420px;
  max-width: 90%;
  padding: 18px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-body {
  padding: 12px 0;
  color: #444;
}
.modal-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
.btn {
  padding: 8px 14px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
}
.btn-secondary {
  background: #f0f0f0;
}
.btn-danger {
  background: #d9534f;
  color: white;
}
.close {
  background: transparent;
  border: none;
  font-size: 16px;
  cursor: pointer;
}
</style>
