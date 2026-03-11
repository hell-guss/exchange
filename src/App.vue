<template>
  <div class="app-shell">
    <header class="glass-header">
      <div class="header-inner">
        <div class="logo">Биржа</div>
        <nav class="nav">
          <RouterLink to="/" class="nav-link">Вход</RouterLink>
          <RouterLink to="/trade" class="nav-link">Торги</RouterLink>
          <RouterLink to="/admin" class="nav-link">Администрирование</RouterLink>
        </nav>
      </div>
    </header>

    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: radial-gradient(circle at top, #d4d7dd 0%, #a5abb5 40%, #8c929c 70%, #7a808a 100%);
  background-attachment: fixed;
}

/* шапка */
.glass-header {
  position: sticky;
  top: 0;
  z-index: 20;
  backdrop-filter: blur(14px);
  background: rgba(232, 233, 235, 0.08);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.header-inner {
  max-width: 1180px;
  margin: 0 auto;
  padding: 10px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.logo {
  font-weight: 600;
  font-size: 1rem;
}

/* навигация */
.nav {
  display: flex;
  gap: 10px;
}

.nav-link {
  text-decoration: none;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  padding: 6px 15px;
  color: #1b1f26;
  font-size: 0.8rem;
  font-weight: 500;
  backdrop-filter: blur(10px);
  transition: background 0.12s, transform 0.05s;
}

/* ховер */
.nav-link:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* активная вкладка */
.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.38);
  color: #11141a;
  transform: translateY(-1px);
}

.app-main {
  max-width: 1180px;
  margin: 20px auto;
  padding: 0 16px 32px;
}
</style>
