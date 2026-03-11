<template>
  <div class="login-wrap">
    <div class="glass-card login-card">
      <h2>Вход брокера</h2>
      <p class="muted">Введите имя, которое есть в 5-й лабе в brokers.json.</p>
      <form @submit.prevent="handleLogin" class="login-form">
        <label>Имя брокера</label>
        <input v-model="name" type="text" class="input" placeholder="Broker1" required />
        <button type="submit" class="btn btn-primary">Войти</button>
        <p v-if="error" class="text-red" style="margin:0;">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTradingStore } from '../stores/trading'

const name = ref('')
const error = ref('')
const router = useRouter()
const trading = useTradingStore()

async function handleLogin() {
  error.value = ''
  try {
    await trading.loadInitialData(name.value)
    trading.connectSocket()
    router.push('/trade')
  } catch (e) {
    error.value = 'Не удалось войти (проверь имя и сервер)'
  }
}
</script>

<style scoped>
.login-wrap {
  min-height: 62vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-card {
  padding: 20px 20px 18px;
  max-width: 360px;
  width: 100%;
}
.login-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}
</style>
