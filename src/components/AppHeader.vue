<template>
  <header class="main-header">
    <div class="header-left">
      <button v-if="!isMainMenu" class="home-btn" @click="goHome" title="Voltar ao menu principal">
        🏠
      </button>
      <h1>{{ headerTitle }}</h1>
    </div>
    <button v-if="!isLoggedIn" class="login-btn" @click="goLogin">Login</button>
    <button v-else class="logout-btn" @click="logout">Logout</button>
  </header>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ref, computed } from 'vue'
const router = useRouter()

const routeTitles: Record<string, string> = {
  '/': 'Menu Principal',
  '/newSchedule': 'Novo Agendamento',
  '/mySchedules': 'Meus Agendamentos',
  '/user': 'Meu Usuário',
  '/status': 'Consultar Status',
  '/assets': 'Gestão de Assets',
  '/adminUsers': 'Gestão de Usuários',
  '/admin': 'Configurações Admin',
  '/login': 'Login',
}

const headerTitle = computed(() => {
  return routeTitles[router.currentRoute.value.path] || 'Gestor de Agendamentos'
})

const isMainMenu = computed(() => {
  return router.currentRoute.value.path === '/'
})

function goHome() {
  router.push('/')
}
function goLogin() {
  router.push('/login')
}
function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}
const isLoggedIn = computed(() => !!localStorage.getItem('token'))
</script>

<style scoped>
.main-header {
  width: 100vw;
  background: #232a36;
  color: #e0e6ed;
  padding: 0 2.5rem 0 2.5rem;
  text-align: left;
  font-size: 2rem;
  font-weight: bold;
  letter-spacing: 1px;
  margin-bottom: 0;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10;
  max-height: 110px;
  min-height: 90px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #222;
  box-sizing: border-box;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.home-btn {
  background: #232a36;
  border: 2px solid #4f8cff;
  color: #e0e6ed;
  width: 50px;
  height: 50px;
  border-radius: 8px;
  font-size: 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.2s,
    color 0.2s,
    transform 0.2s;
  flex-shrink: 0;
  padding: 0;
}

.home-btn:hover {
  background: #4f8cff;
  color: #fff;
  transform: scale(1.1);
}

.main-header h1 {
  font-size: 2rem;
  margin: 0;
  padding: 0;
  line-height: 1.1;
  max-width: calc(100vw - 250px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.login-btn {
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  padding: 0.7rem 1.5rem;
  margin-right: 1.5rem;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
}

.login-btn:hover {
  background: #3766b1;
}

.logout-btn {
  background: #e74c3c;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  padding: 0.7rem 1.5rem;
  margin-right: 1.5rem;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
}

.logout-btn:hover {
  background: #c0392b;
}
</style>
