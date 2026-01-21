<template>
  <div class="main-menu">
    <AppHeader />
    <h2>Configurações Admin</h2>

    <form class="config-form" @submit.prevent="submitConfig">
      <div class="field">
        <label>loopTime (ms)</label>
        <input type="number" v-model.number="config.loopTime" />
      </div>

      <div class="field">
        <label>minTime_highScore</label>
        <input type="number" v-model.number="config.minTime_highScore" />
      </div>

      <div class="field">
        <label>minTime_midScore</label>
        <input type="number" v-model.number="config.minTime_midScore" />
      </div>

      <div class="field">
        <label>minTime_lowScore</label>
        <input type="number" v-model.number="config.minTime_lowScore" />
      </div>

      <div class="field">
        <label>highScore</label>
        <input step="0.1" type="number" v-model.number="config.highScore" />
      </div>

      <div class="field">
        <label>midScore</label>
        <input step="0.1" type="number" v-model.number="config.midScore" />
      </div>

      <div class="field">
        <label>BaseRating</label>
        <input step="0.1" type="number" v-model.number="config.BaseRating" />
      </div>

      <div class="field">
        <label>BaseWeight</label>
        <input type="number" v-model.number="config.BaseWeight" />
      </div>

      <div class="actions">
        <button type="submit">Salvar</button>
      </div>

      <p class="status success" v-if="success">Configuração salva com sucesso.</p>
      <p class="status error" v-if="error">Erro: {{ error }}</p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import { fetchWithAuth } from '../utils/auth'

type Config = {
  loopTime: number
  minTime_highScore: number
  minTime_midScore: number
  minTime_lowScore: number
  highScore: number
  midScore: number
  BaseRating: number
  BaseWeight: number
}

const config = ref<Config>({
  loopTime: 0,
  minTime_highScore: 0,
  minTime_midScore: 0,
  minTime_lowScore: 0,
  highScore: 0,
  midScore: 0,
  BaseRating: 0,
  BaseWeight: 0,
})

const success = ref(false)
const error = ref<string | null>(null)

const CONFIG_URL = 'http://localhost:2525/config'

async function loadConfig() {
  success.value = false
  error.value = null
  try {
    const res = await fetchWithAuth(CONFIG_URL)
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
    const data = await res.json()
    Object.assign(config.value, data)
  } catch (err: any) {
    error.value = err?.message || String(err)
  }
}

async function submitConfig() {
  success.value = false
  error.value = null
  try {
    const res = await fetchWithAuth(CONFIG_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config.value),
    })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
    success.value = true
  } catch (err: any) {
    error.value = err?.message || String(err)
  }
}

onMounted(() => {
  loadConfig()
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
}
.config-form {
  width: 420px;
  background: #0f1720;
  padding: 1.25rem;
  border-radius: 8px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.6);
}
.field {
  display: flex;
  flex-direction: column;
  margin-bottom: 0.75rem;
}
.field label {
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
  color: #cbd5e1;
}
.field input {
  padding: 0.5rem;
  border-radius: 4px;
  border: 1px solid #24303a;
  background: #0b1116;
  color: #e6eef6;
}
.actions {
  text-align: right;
  margin-top: 0.5rem;
}
.actions button {
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  background: #2563eb;
  color: white;
  border: none;
}
.status {
  margin-top: 0.75rem;
}
.status.success {
  color: #86efac;
}
.status.error {
  color: #fda4af;
}
</style>
