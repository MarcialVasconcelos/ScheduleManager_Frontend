<template>
  <div>
    <AppHeader />
    <div class="main-menu">
      <h2>Meus Agendamentos</h2>
      <table class="schedules-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Local</th>
            <th>Asset</th>
            <th>Início</th>
            <th>Fim</th>
            <th>Criado em</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="sched in schedulesFiltered" :key="sched.id">
            <td>{{ sched.id }}</td>
            <td>{{ sched.locID }}</td>
            <td>{{ sched.asset }}</td>
            <td>{{ formatDate(sched.startDaT) }}</td>
            <td>{{ formatDate(sched.endDaT) }}</td>
            <td>{{ formatDate(sched.created_on) }}</td>
            <td>
              <span v-if="sched.confirmed === 1" class="confirmed">Confirmado</span>
              <span v-else-if="sched.confirmed === null || sched.confirmed === undefined" class="pending">Pendente</span>
            </td>
            <td>
              <button class="delete-btn" @click="deleteSchedule(sched.id)">
                <span class="icon">🗑️</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import AppHeader from '../components/AppHeader.vue';
import { getUser, fetchWithAuth } from '../utils/auth';

const schedules = ref<any[]>([]);
const schedulesFiltered = computed(() =>
  schedules.value.filter(s => s.confirmed !== 0)
);

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleString();
}

async function fetchSchedules() {
  // Se getUser retorna o id diretamente, use como userID
  const userID = getUser();
  if (!userID) {
    alert('Usuário não encontrado. Faça login novamente.')
    return;
  }

  const res = await fetchWithAuth(`http://localhost:2525/schedules/UID/${userID}`);
  if (res.ok) {
    const data = await res.json();
    console.log('Schedules data:', data[0]);
    schedules.value = Array.isArray(data[0]) ? data[0] : [];
  } else {
    schedules.value = [];
  }
}

async function deleteSchedule(id: number) {
  if (!confirm('Deseja realmente cancelar este agendamento?')) return;
  // Envia todos os dados do agendamento, alterando apenas confirmed para 0
  const sched = schedules.value.find(s => s.id === id);
  if (!sched) return;
  const updated = { ...sched, confirmed: 0 };
  const res = await fetchWithAuth(`http://localhost:2525/schedules/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updated)
  });
  if (res.ok) {
    schedules.value = schedules.value.map(s =>
      s.id === id ? updated : s
    );
  }
}

onMounted(() => {
  fetchSchedules();
});
</script>

<style scoped>
.main-menu {
  min-height: 100vh;
  background: #181c24;
  width: 100vw;
  min-width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: auto;
  z-index: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 2rem 0;
}
h2 {
  color: #e0e6ed;
  margin-bottom: 2rem;
}
.schedules-table {
  width: 90%;
  max-width: 900px;
  margin: 0 auto;
  background: #232a36;
  border-radius: 12px;
  color: #e0e6ed;
  border-collapse: collapse;
  box-shadow: 0 2px 16px rgba(0,0,0,0.12);
}
.schedules-table th, .schedules-table td {
  padding: 1rem;
  border-bottom: 1px solid #4f8cff33;
  text-align: center;
}
.schedules-table th {
  background: #232a36;
  font-weight: 600;
}
.confirmed {
  color: #4f8cff;
  font-weight: bold;
}
.pending {
  color: #ffb84f;
  font-weight: bold;
}
.delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.5rem;
  color: #ff4f4f;
  transition: color 0.2s;
}
.delete-btn:hover {
  color: #ff0000;
}
</style>
