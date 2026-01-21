<template>
  <div class="main-menu">
    <AppHeader />
    <h2>Gestão de Usuários</h2>
    <button class="add-btn" @click="openAdd">Adicionar Usuário</button>

    <!-- Informações de Paginação -->
    <div class="pagination-info">
      <span>Página {{ currentPage }} de {{ totalPages }} | Total: {{ users.length }} usuários</span>
    </div>

    <table class="users-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nome</th>
          <th>Sobrenome</th>
          <th>Email</th>
          <th>Admin</th>
          <th>Ativo</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in paginatedUsers" :key="user.id">
          <td>{{ user.id }}</td>
          <td>{{ user.name }}</td>
          <td>{{ user.lastName }}</td>
          <td>{{ user.email }}</td>
          <td>{{ user.admin === 1 ? 'Sim' : 'Não' }}</td>
          <td>{{ user.active === 1 ? 'Sim' : 'Não' }}</td>
          <td>
            <button class="icon-btn" @click="openEdit(user)">✏️</button>
            <button class="icon-btn" @click="confirmDelete(user.id)">🗑️</button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Controles de Paginação -->
    <div class="pagination-controls" v-if="totalPages > 1">
      <button class="pagination-btn" @click="previousPage" :disabled="currentPage === 1">
        ← Anterior
      </button>
      <div class="page-input">
        <input
          type="number"
          v-model.number="currentPage"
          :min="1"
          :max="totalPages"
          @change="validatePage"
        />
        <span>de {{ totalPages }}</span>
      </div>
      <button class="pagination-btn" @click="nextPage" :disabled="currentPage === totalPages">
        Próxima →
      </button>
    </div>

    <div v-if="showEditPopup" class="popup-bg">
      <div class="popup">
        <h3>{{ isAdding ? 'Adicionar Usuário' : 'Editar Usuário' }}</h3>
        <form @submit.prevent="isAdding ? saveAdd() : saveEdit()">
          <div class="form-row"><label>Nome:</label><input v-model="editUser.name" required /></div>
          <div class="form-row">
            <label>Sobrenome:</label><input v-model="editUser.lastName" required />
          </div>
          <div class="form-row">
            <label>Email:</label><input type="email" v-model="editUser.email" required />
          </div>
          <div class="form-row" v-if="isAdding">
            <label>Senha:</label><input type="password" v-model="editUser.password" required />
          </div>
          <div class="form-row">
            <label>Admin:</label>
            <input
              type="checkbox"
              v-model.number="editUser.admin"
              :true-value="1"
              :false-value="0"
            />
          </div>
          <div class="form-row">
            <label>Ativo:</label>
            <input
              type="checkbox"
              v-model.number="editUser.active"
              :true-value="1"
              :false-value="0"
            />
          </div>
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
import { ref, onMounted, computed } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import { fetchWithAuth } from '../utils/auth'
import { useRouter } from 'vue-router'

const router = useRouter()
const users = ref<any[]>([])
const showEditPopup = ref(false)
const editUser = ref<any>({})
const isAdding = ref(false)
const currentPage = ref(1)
const itemsPerPage = 20

const totalPages = computed(() => {
  return Math.ceil(users.value.length / itemsPerPage)
})

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return users.value.slice(start, end)
})

function validatePage() {
  if (currentPage.value < 1) currentPage.value = 1
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
}

function previousPage() {
  if (currentPage.value > 1) currentPage.value--
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++
}

function checkAdmin() {
  const user = window.localStorage.getItem('admin')
  try {
    const u = user ? JSON.parse(user) : {}
    if (!u) router.push('/')
  } catch {
    router.push('/')
  }
}

async function fetchUsers() {
  const res = await fetchWithAuth('http://localhost:2525/users')
  if (res.ok) {
    const data = await res.json()
    users.value = Array.isArray(data) ? data : []
    currentPage.value = 1
  }
}

function openAdd() {
  editUser.value = { name: '', lastName: '', email: '', password: '', admin: 0, active: 1 }
  showEditPopup.value = true
  isAdding.value = true
}

function openEdit(user: any) {
  editUser.value = { ...user }
  showEditPopup.value = true
  isAdding.value = false
}

function closeEdit() {
  showEditPopup.value = false
  editUser.value = {}
}

async function saveEdit() {
  const patchData: any = { id: editUser.value.id }

  const originalUser = users.value.find((u) => u.id === editUser.value.id)
  for (const key of Object.keys(editUser.value)) {
    if (editUser.value[key] !== originalUser[key]) {
      patchData[key] = editUser.value[key]
    }
  }

  if (Object.keys(patchData).length === 1) {
    alert('Nenhuma alteração detectada.')
    return
  }

  const res = await fetchWithAuth('http://localhost:2525/users', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patchData),
  })

  if (res.ok) {
    await fetchUsers()
    closeEdit()
  } else {
    alert('Erro ao salvar.')
  }
}

async function saveAdd() {
  const res = await fetchWithAuth('http://localhost:2525/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(editUser.value),
  })

  if (res.ok) {
    await fetchUsers()
    closeEdit()
  } else {
    alert('Erro ao adicionar.')
  }
}

async function confirmDelete(id: number) {
  if (!confirm('Deseja realmente excluir este usuário?')) return

  const res = await fetchWithAuth(`http://localhost:2525/users/${id}`, {
    method: 'DELETE',
  })

  if (res.ok) {
    await fetchUsers()
  } else {
    alert('Erro ao excluir.')
  }
}

onMounted(() => {
  checkAdmin()
  fetchUsers()
})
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
  margin-bottom: 2rem;
  color: #e0e6ed;
}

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

.pagination-info {
  color: #e0e6ed;
  margin-bottom: 1rem;
  font-size: 0.95rem;
}

.users-table {
  width: 90%;
  max-width: 1000px;
  margin: 2rem auto;
  background: #232a36;
  border-radius: 12px;
  color: #e0e6ed;
  border-collapse: collapse;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.12);
}

.users-table th,
.users-table td {
  padding: 1rem;
  border-bottom: 1px solid #4f8cff33;
  text-align: center;
}

.users-table th {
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

.pagination-controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
  align-items: center;
  margin: 2rem 0;
}

.pagination-btn {
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1.5rem;
  font-size: 0.95rem;
  cursor: pointer;
  transition: background 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: #3766b6;
}

.pagination-btn:disabled {
  background: #888;
  cursor: not-allowed;
  opacity: 0.6;
}

.page-input {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  color: #e0e6ed;
}

.page-input input {
  width: 70px;
  background: #232a36;
  color: #e0e6ed;
  border: 1px solid #4f8cff33;
  border-radius: 6px;
  padding: 0.5rem;
  font-size: 0.95rem;
  text-align: center;
}

.popup-bg {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.popup {
  background: #232a36;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
  max-height: 80vh;
  overflow-y: auto;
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

input[type='text'],
input[type='email'],
input[type='password'] {
  background: #181c24;
  color: #e0e6ed;
  border: 1px solid #4f8cff33;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 1rem;
  min-width: 200px;
}

input[type='checkbox'] {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: #4f8cff;
}

.popup-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.save-btn {
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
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
