<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="brand">
        <span class="logo-icon">✦</span>
        <span class="logo-text">Vintage</span>
      </div>

      <h2>Login to Vintage</h2>
      <p class="subtitle">Enter your details below</p>

      <div class="field">
        <label>Email *</label>
        <input v-model="email" type="email" placeholder="Enter your email" />
      </div>

      <div class="field">
        <label>Password *</label>
        <div class="input-wrap">
          <input
            v-model="password"
            :type="showPass ? 'text' : 'password'"
            placeholder="Enter your password"
          />
          <button class="toggle-pass" @click="showPass = !showPass">
            {{ showPass ? '🙈' : '👁️' }}
          </button>
        </div>
      </div>

      <p class="error" v-if="errorMsg">{{ errorMsg }}</p>

      <button class="btn-primary" @click="handleLogin" :disabled="loading">
        {{ loading ? 'Loading...' : 'Continue' }}
      </button>

      <p class="switch-auth">
        Don't have an account?
        <RouterLink to="/register">Sign Up</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/config";

const email = ref("");
const password = ref("");
const showPass = ref(false);
const errorMsg = ref("");
const loading = ref(false);
const router = useRouter();

async function handleLogin() {
  errorMsg.value = "";
  loading.value = true;
  try {
    await signInWithEmailAndPassword(auth, email.value, password.value);
    router.push("/");
  } catch (err) {
    errorMsg.value = "Email atau password salah.";
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9f9f9;
}
.auth-card {
  background: white;
  padding: 40px;
  border-radius: 12px;
  width: 380px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 28px;
}
.logo-icon { color: #00a8a8; font-size: 20px; }
.logo-text { font-size: 18px; font-weight: 700; }
h2 { font-size: 20px; font-weight: 700; margin-bottom: 4px; }
.subtitle { color: #888; font-size: 14px; margin-bottom: 24px; }
.field { margin-bottom: 16px; }
.field label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; }
.field input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  box-sizing: border-box;
}
.field input:focus { outline: none; border-color: #00a8a8; }
.input-wrap { position: relative; }
.input-wrap input { padding-right: 40px; }
.toggle-pass {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
}
.error { color: #d9534f; font-size: 13px; margin-bottom: 12px; }
.btn-primary {
  width: 100%;
  padding: 12px;
  background: #00a8a8;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 4px;
}
.btn-primary:hover { background: #009090; }
.btn-primary:disabled { background: #aaa; cursor: not-allowed; }
.switch-auth { text-align: center; margin-top: 16px; font-size: 13px; color: #666; }
.switch-auth a { color: #00a8a8; text-decoration: none; font-weight: 600; }
</style>