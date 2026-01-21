<template>
  <div class="main-menu">
    <AppHeader />
    <h2>Gestão de Assets</h2>
    <button class="add-btn" @click="openAdd">Adicionar Localidade</button>
    <table class="assets-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nome</th>
          <th>Tipo</th>
          <th>Capacidade</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="loc in locations" :key="loc.id">
          <td>{{ loc.id }}</td>
          <td>{{ loc.name }}</td>
          <td>{{ loc.type }}</td>
          <td>{{ loc.capacity }}</td>
          <td>
            <button class="icon-btn" @click="openEdit(loc)">✏️</button>
            <button class="icon-btn" @click="confirmDelete(loc.id)">🗑️</button>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="showEditPopup" class="popup-bg">
      <div class="popup">
        <h3>{{ isAdding ? 'Adicionar Localidade' : 'Editar Local' }}</h3>
        <form @submit.prevent="isAdding ? saveAdd() : saveEdit()">
          <div class="form-row"><label>Nome:</label><input v-model="editLoc.name" /></div>
          <div class="form-row"><label>Tipo:</label><input v-model="editLoc.type" /></div>
          <div class="form-row"><label>Capacidade:</label><input type="number" v-model="editLoc.capacity" min="1" /></div>
          <div class="popup-actions">
            <button type="submit" class="save-btn">Salvar</button>
            <button type="button" @click="closeEdit" class="cancel-btn">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import AppHeader from '../components/AppHeader.vue';
import { getUser, fetchWithAuth } from '../utils/auth';
import { useRouter } from 'vue-router';

const router = useRouter();
const locations = ref<any[]>([]);
const showEditPopup = ref(false);
const editLoc = ref<any>({});
const isAdding = ref(false);

function checkAdmin() {
  const user = window.localStorage.getItem('admin');
  try {
    const u = user ? JSON.parse(user) : {};
    if (!u) router.push('/');
  } catch {
    router.push('/');
  }
}

async function fetchLocations() {
  const res = await fetchWithAuth('http://localhost:2525/locations');
  if (res.ok) {
    const data = await res.json();
    locations.value = Array.isArray(data) ? data : [];
  }
}

function openAdd() {
  editLoc.value = { name: '', type: '', capacity: 1 };
  showEditPopup.value = true;
  isAdding.value = true;
}
function openEdit(loc: any) {
  editLoc.value = { ...loc };
  showEditPopup.value = true;
  isAdding.value = false;
}
function closeEdit() {
  showEditPopup.value = false;
  editLoc.value = {};
}
async function saveEdit() {
  const res = await fetchWithAuth(`http://localhost:2525/locations/${editLoc.value.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(editLoc.value)
  });
  if (res.ok) {
    await fetchLocations();
    closeEdit();
  } else {
    alert('Erro ao salvar.');
  }
}
async function saveAdd() {
  const res = await fetchWithAuth('http://localhost:2525/locations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(editLoc.value)
  });
  if (res.ok) {
    await fetchLocations();
    closeEdit();
  } else {
    alert('Erro ao adicionar.');
  }
}
async function confirmDelete(id: number) {
  if (!confirm('Deseja realmente excluir este local?')) return;
  const res = await fetchWithAuth(`http://localhost:2525/locations/${id}`, {
    method: 'DELETE'
  });
  if (res.ok) {
    await fetchLocations();
  } else {
    alert('Erro ao excluir.');
  }
}

onMounted(() => {
  checkAdmin();
  fetchLocations();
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
h2 { margin-bottom: 2rem; }
.add-btn {
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  margin-bottom: 1.5rem;
  transition: background 0.2s;
}
.add-btn:hover {
  background: #3766b6;
}
.assets-table {
  width: 90%;
  max-width: 900px;
  margin: 2rem auto;
  background: #232a36;
  border-radius: 12px;
  color: #e0e6ed;
  border-collapse: collapse;
  box-shadow: 0 2px 16px rgba(0,0,0,0.12);
}
.assets-table th, .assets-table td {
  padding: 1rem;
  border-bottom: 1px solid #4f8cff33;
  text-align: center;
}
.assets-table th {
  background: #232a36;
  font-weight: 600;
}
.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.3rem;
  margin: 0 0.3rem;
  color: #4f8cff;
  transition: color 0.2s;
}
.icon-btn:hover {
  color: #ff4f4f;
}
.popup-bg {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.popup {
  background: #232a36;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.popup h3 {
  color: #e0e6ed;
  margin-bottom: 1rem;
}
.form-row {
  margin-bottom: 1.2rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}
label {
  color: #e0e6ed;
  min-width: 100px;
  font-weight: 500;
}
input[type="text"],
input[type="number"] {
  background: #181c24;
  color: #e0e6ed;
  border: 1px solid #4f8cff33;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 1rem;
}
.save-btn {
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  margin-right: 1rem;
  transition: background 0.2s;
}
.save-btn:hover {
  background: #3766b6;
}
.cancel-btn {
  background: #ff4f4f;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
}
.cancel-btn:hover {
  background: #b60000;
}
</style>
