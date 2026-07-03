<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="brand">
        <svg width="22" height="22" viewBox="0 0 261.76 226.69" xmlns="http://www.w3.org/2000/svg">
        <path d="M161.096 0L130.88 53.619 100.664 0H0l130.88 226.69L261.76 0z" fill="#41b883"/>
        <path d="M161.096 0L130.88 53.619 100.664 0H52.346l78.534 136.01L209.414 0z" fill="#34495e"/>
      </svg>
        <span class="logo-text">Vintage</span>
      </div>

      <template v-if="!registered">
        <h2>Sign up</h2>
        <p class="subtitle">Enter your details below</p>

        <div class="field">
          <label>Full Name *</label>
          <input v-model="fullName" type="text" placeholder="Enter your fullname" />
        </div>

        <div class="field">
          <label>Username *</label>
          <input v-model="username" type="text" placeholder="Enter your username" />
        </div>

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

        <div class="field">
          <label>Confirmation Password *</label>
          <div class="input-wrap">
            <input
              v-model="confirmPassword"
              :type="showConfirm ? 'text' : 'password'"
              placeholder="Enter your password"
            />
            <button class="toggle-pass" @click="showConfirm = !showConfirm">
              {{ showConfirm ? '🙈' : '👁️' }}
            </button>
          </div>
        </div>

        <div class="field avatar-field">
          <label>Profile Photo</label>
          <div class="avatar-upload">
            <div class="avatar-preview">
              <img v-if="avatarPreview" :src="avatarPreview" alt="preview" />
              <span v-else class="avatar-placeholder">👤</span>
            </div>
            <label class="btn-upload">
              Choose Photo
              <input type="file" accept="image/*" @change="handlePhotoChange" hidden />
            </label>
          </div>
        </div>

        <div class="agree">
          <input type="checkbox" v-model="agreed" id="agree" />
          <label for="agree">
            By clicking sign up, I hereby agree and consent to
            <a href="#">Terms & Conditions</a>. I have read
            <a href="#">Privacy policy</a>.
          </label>
        </div>

        <p class="error" v-if="errorMsg">{{ errorMsg }}</p>

        <button class="btn-primary" @click="handleRegister" :disabled="loading">
          {{ loading ? 'Loading...' : 'Sign up' }}
        </button>

        <p class="switch-auth">
          Already have an account?
          <RouterLink to="/login">Login</RouterLink>
        </p>
      </template>

      <template v-else>
        <div class="success-state">
          <div class="success-icon">📧</div>
          <h3>Successfully Register</h3>
          <p>Thank you for register at Vintage. You'll find your favorite items are loved posted here.</p>
          <button class="btn-primary" @click="$router.push('/')">
            Go to Home Page
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { ref as dbRef, set } from "firebase/database";
import { auth, db } from "../firebase/config";

const fullName = ref("");
const username = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const agreed = ref(false);
const showPass = ref(false);
const showConfirm = ref(false);
const errorMsg = ref("");
const loading = ref(false);
const registered = ref(false);
const router = useRouter();

const avatarPreview = ref(null);
const avatarFile = ref(null);

function handlePhotoChange(e) {
  const file = e.target.files[0];
  if (!file) return;
  avatarFile.value = file;
  const reader = new FileReader();
  reader.onload = (ev) => {
    avatarPreview.value = ev.target.result;
  };
  reader.readAsDataURL(file);
}


async function handleRegister() {
  errorMsg.value = "";

  if (!fullName.value || !username.value || !email.value || !password.value) {
    errorMsg.value = "Semua field harus diisi.";
    return;
  }
  if (password.value !== confirmPassword.value) {
    errorMsg.value = "Password tidak cocok.";
    return;
  }
  if (!agreed.value) {
    errorMsg.value = "Kamu harus menyetujui Terms & Conditions.";
    return;
  }

  loading.value = true;
  try {
    const userCred = await createUserWithEmailAndPassword(auth, email.value, password.value);

    await updateProfile(userCred.user, { displayName: username.value });

    if (avatarPreview.value) {
      localStorage.setItem("avatarUrl_" + userCred.user.uid, avatarPreview.value);
    }

    await set(dbRef(db, "users/" + userCred.user.uid), {
      fullName: fullName.value,
      username: username.value,
      email: email.value,
    });

    registered.value = true;
  } catch (err) {
    if (err.code === "auth/email-already-in-use") {
      errorMsg.value = "Email sudah terdaftar.";
    } else {
      errorMsg.value = "Registrasi gagal. Coba lagi.";
    }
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
  width: 420px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.logo-text { font-size: 18px; font-weight: 700; }
h2 { font-size: 20px; font-weight: 700; margin-bottom: 4px; }
.subtitle { color: #888; font-size: 14px; margin-bottom: 20px; }
.field { margin-bottom: 14px; }
.field label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 5px; }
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
.avatar-field { margin-bottom: 16px; }
.avatar-upload {
  display: flex;
  align-items: center;
  gap: 16px;
}
.avatar-preview {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px dashed #ddd;
}
.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-placeholder {
  font-size: 28px;
  color: #ccc;
}
.btn-upload {
  padding: 8px 16px;
  border: 1px solid #00a8a8;
  color: #00a8a8;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  background: white;
}
.btn-upload:hover { background: #f0fafa; }
.agree {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  margin-bottom: 16px;
  font-size: 12px;
  color: #555;
}
.agree input { margin-top: 3px; accent-color: #00a8a8; }
.agree a { color: #00a8a8; }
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
}
.btn-primary:hover { background: #009090; }
.btn-primary:disabled { background: #aaa; cursor: not-allowed; }
.switch-auth { text-align: center; margin-top: 16px; font-size: 13px; color: #666; }
.switch-auth a { color: #00a8a8; text-decoration: none; font-weight: 600; }
.success-state { text-align: center; padding: 20px 0; }
.success-icon { font-size: 60px; margin-bottom: 16px; }
.success-state h3 { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
.success-state p { color: #666; font-size: 14px; margin-bottom: 24px; }
</style>