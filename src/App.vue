<script setup lang="ts">
// Página inicial simples com apenas um botão para novo agendamento
</script>

<template>
  <router-view />
</template>

<style scoped>
.main-menu {
  min-height: 100vh;
  background: #181c24;
}

.menu-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 3.5rem;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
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
  box-shadow: 0 2px 16px rgba(0,0,0,0.12);
  transition: background 0.2s, color 0.2s, transform 0.2s;
  border: 2px solid #4f8cff;
  text-align: center;
}
.menu-btn:hover {
  background: #4f8cff;
  color: #fff;
  transform: translateY(-4px) scale(1.04);
}
.icon {
  font-size: 3.2rem;
  margin-bottom: 1.2rem;
}
.menu-btn span {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  width: 100%;
  text-align: center;
}
</style>
