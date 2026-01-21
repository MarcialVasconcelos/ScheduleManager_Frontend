<template>
  <div class="main-menu">
    <AppHeader />
    <main class="menu-grid">
      <router-link class="menu-btn" to="/newSchedule">
        <span class="icon">🗓️</span>
        <span>Novo Agendamento</span>
      </router-link>
      <router-link class="menu-btn" to="/mySchedules">
        <span class="icon">📋</span>
        <span>Meus Agendamentos</span>
      </router-link>
      <router-link class="menu-btn" to="/user">
        <span class="icon">👤</span>
        <span>Meu Usuário</span>
      </router-link>
      <router-link class="menu-btn" to="/status">
        <span class="icon">🔎</span>
        <span>Consultar Status</span>
      </router-link>
      <router-link v-if="isAdmin" class="menu-btn" to="/assets">
        <span class="icon">💼</span>
        <span>Gestão de Assets</span>
      </router-link>
      <router-link v-if="isAdmin" class="menu-btn" to="/adminUsers">
        <span class="icon">👥</span>
        <span>Gestão de Usuários</span>
      </router-link>
      <router-link v-if="isAdmin" class="menu-btn" to="/admin">
        <span class="icon">⚙️</span>
        <span>Configurações Admin</span>
      </router-link>
    </main>
  </div>
</template>

<script setup lang="ts">
import AppHeader from '../components/AppHeader.vue'
import { ref } from 'vue'

const isAdmin = ref(false)
if (typeof window !== 'undefined') {
  const user = window.localStorage.getItem('admin')
  try {
    const u = user ? JSON.parse(user) : {}
    isAdmin.value = !!u
  } catch {
    isAdmin.value = false
  }
}
</script>

<style scoped>
:global(body),
:global(html) {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  width: 100vw;
  min-height: 100vh;
  background: #181c24;
  border: none;
  box-shadow: none;
}
:global(#app) {
  margin: 0 !important;
  padding: 0 !important;
  width: 100vw;
  min-height: 100vh;
  box-sizing: border-box;
  background: #181c24;
}

.main-menu {
  min-height: 100vh;
  background: #181c24;
  width: 100vw;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.menu-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 3.5rem;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  width: 100%;
  margin-top: 8rem;
  margin-left: 0;
  margin-right: 0;
  padding: 0;
  box-sizing: border-box;
  position: static;
}
.menu-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 180px;
  height: 180px;
  background: #232a36;
  color: #e0e6ed;
  border-radius: 18px;
  font-size: 1.25rem;
  font-weight: 500;
  text-decoration: none;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.12);
  transition:
    background 0.2s,
    color 0.2s,
    transform 0.2s;
  border: 2px solid #4f8cff;
  text-align: center;
}
.menu-btn:hover {
  background: #4f8cff;
  color: #fff;
  transform: translateY(-4px) scale(1.04);
}
.menu-btn span {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  width: 100%;
  text-align: center;
}
.icon {
  font-size: 3.2rem;
  margin-bottom: 1.2rem;
}
</style>
