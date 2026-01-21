<template>
  <div class="main-menu">
    <AppHeader />
    <div class="user-view">
      <h2>Meus Dados</h2>
      <form @submit.prevent>
        <div class="form-row">
          <label>Nome:</label>
          <input type="text" v-model="editUser.name" :disabled="!isEditing" />
        </div>
        <div class="form-row">
          <label>Sobrenome:</label>
          <input type="text" v-model="editUser.lastName" :disabled="!isEditing" />
        </div>
        <div class="form-row">
          <label>Email:</label>
          <input type="email" v-model="editUser.email" :disabled="!isEditing" />
        </div>
        <div class="form-row">
          <label>Rating:</label>
          <span class="stars">
            <span v-for="i in 5" :key="i"
              class="star"
              :class="{
                filled: i <= Math.floor(editUser.avgRating),
                partial: i === Math.ceil(editUser.avgRating) && editUser.avgRating % 1 !== 0
              }"
              :style="i === Math.ceil(editUser.avgRating) && editUser.avgRating % 1 !== 0 ? getPartialStarStyle() : {}"
              >★</span>
          </span>
          <span class="rating-value">{{ editUser.avgRating?.toFixed(1) }}</span>
        </div>
        <div v-if="user.admin" class="form-row">
          <label>ID:</label>
          <input type="text" v-model="editUser.id" disabled />
        </div>
        <div v-if="user.admin" class="form-row">
          <label>Ativo:</label>
          <input type="checkbox" :checked="editUser.active === 1" @change="handleActiveChange" :disabled="!isEditing" />
        </div>
        <div v-if="user.admin" class="form-row">
          <label>Admin:</label>
          <input type="checkbox" :checked="editUser.admin === 1" @change="handleAdminChange" :disabled="!isEditing" />
        </div>
        <div v-if="isEditing" class="form-row">
          <label>Senha:</label>
          <input type="password" v-model="editPassword" placeholder="Nova senha" />
        </div>
        <div class="form-row">
          <button v-if="!isEditing" type="button" @click="enableEdit" class="edit-btn">Habilitar Edição</button>
          <template v-else>
            <button type="button" @click="saveEdit" class="save-btn">Salvar</button>
            <button type="button" @click="cancelEdit" class="cancel-btn">Cancelar</button>
          </template>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import AppHeader from '../components/AppHeader.vue';
import { getUser, fetchWithAuth } from '../utils/auth';

const user = ref<any>({});
const editUser = ref<any>({});
const isEditing = ref(false);
const editPassword = ref('');

function enableEdit() {
  isEditing.value = true;
  editUser.value = { ...user.value };
  editPassword.value = '';
}
function cancelEdit() {
  isEditing.value = false;
  editUser.value = { ...user.value };
  editPassword.value = '';
}
function handleActiveChange(e: Event) {
  const target = e.target as HTMLInputElement;
  editUser.value.active = target.checked ? 1 : 0;
}
function handleAdminChange(e: Event) {
  const target = e.target as HTMLInputElement;
  editUser.value.admin = target.checked ? 1 : 0;
}

function getPartialStarStyle() {
  const fraction = editUser.value.avgRating % 1;
  const percent = Math.round(fraction * 100);
  return {
    '--percent': `${percent}%`,
    background: `linear-gradient(90deg, #ffb84f ${percent}%, #232a36 ${percent}%)`,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    color: '#ffb84f',
    opacity: 1,
  };
}

async function fetchUserData() {
  const userID = getUser();
  if (!userID) {
    alert('Usuário não encontrado. Faça login novamente.');
    return;
  }
  const res = await fetchWithAuth(`http://localhost:2525/users/${userID}`);
  if (res.ok) {
    const data = await res.json();
    user.value = data[0] || {};
    editUser.value = { ...user.value };
  } else {
    alert('Erro ao buscar dados do usuário.');
  }
}

async function saveEdit() {
  const userID = editUser.value.id;
  const patchData: any = {};
  // Só envia campos alterados
  for (const key of Object.keys(editUser.value)) {
    if (editUser.value[key] !== user.value[key]) {
      patchData[key] = editUser.value[key];
    }
  }
  if (editPassword.value) {
    patchData.password = editPassword.value;
  }
  patchData.id = userID;
  if (Object.keys(patchData).length === 0) {
    alert('Nenhuma alteração detectada.');
    return;
  }
  const res = await fetchWithAuth('http://localhost:2525/users', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patchData)
  });
  if (res.ok) {
    alert('Dados atualizados com sucesso!');
    isEditing.value = false;
    fetchUserData();
  } else {
    alert('Erro ao salvar dados.');
  }
}

onMounted(() => {
  fetchUserData();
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
.user-view {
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
.user-view h2 {
  color: #e0e6ed;
  margin-bottom: 2rem;
}
h2 { margin-bottom: 2rem; }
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
input[type="email"],
input[type="number"] {
  background: #232a36;
  color: #e0e6ed;
  border: 1px solid #4f8cff33;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 1rem;
}
input:disabled {
  background: #232a36;
  color: #888;
}
.edit-btn {
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
}
.edit-btn:hover {
  background: #3766b6;
}
.stars {
  font-size: 1.5rem;
  color: #ffb84f;
  margin-right: 0.5rem;
  display: inline-block;
}
.star {
  opacity: 1;
  position: relative;
  display: inline-block;
  color: #232a36;
}
.star.filled {
  color: #ffb84f;
}
.star.partial {
  /* gradiente para parte preenchida */
  background: linear-gradient(90deg, #ffb84f var(--percent, 50%), #232a36 var(--percent, 50%));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  /* text-fill-color: transparent; */
  color: #ffb84f;
}
.rating-value {
  color: #e0e6ed;
  font-weight: bold;
  margin-left: 0.5rem;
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
