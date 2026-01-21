<template>
  <div class="main-menu">
    <AppHeader />
    <h2>Consultar Status</h2>
    <div class="status-form">
      <div class="form-row">
        <label>Tipo:</label>
        <select v-model="selectedType" @change="fetchLocations">
          <option value="">Selecione</option>
          <option v-for="type in types" :key="type" :value="type">{{ type }}</option>
        </select>
      </div>
      <div class="form-row">
        <label>Localidade:</label>
        <select v-model="selectedLoc" @change="showMatrix">
          <option value="">Selecione</option>
          <option v-for="loc in locations" :key="loc.id" :value="loc.id">{{ loc.name }}</option>
        </select>
      </div>
    </div>
    <div v-if="matrix.length" class="matrix-container">
      <div
        class="matrix-row"
        v-for="(row, i) in matrixRows"
        :key="i"
        :style="{
          display: 'grid',
          gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
          gap: '1rem',
          marginBottom: '0.7rem',
          justifyContent: 'center',
        }"
      >
        <span v-for="(cell, j) in row" :key="j" class="matrix-cell" :class="cell">{{
          i * gridColumns + j + 1
        }}</span>
      </div>
      <div
        class="legend"
        style="margin-top: 1rem; display: flex; gap: 1.5rem; justify-content: center"
      >
        <span style="display: flex; align-items: center; gap: 0.4rem">
          <span class="legend-circle green"></span>
          <span style="color: #2ecc40; font-weight: bold">Disponível</span>
        </span>
        <span style="display: flex; align-items: center; gap: 0.4rem">
          <span class="legend-circle yellow"></span>
          <span style="color: #ffd600; font-weight: bold">Sem informação</span>
        </span>
        <span style="display: flex; align-items: center; gap: 0.4rem">
          <span class="legend-circle red"></span>
          <span style="color: #e74c3c; font-weight: bold">Ocupado</span>
        </span>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import { fetchWithAuth } from '../utils/auth'

const types = ref<string[]>([])
const locations = ref<any[]>([])
const selectedType = ref('')
const selectedLoc = ref('')
const matrix = ref<string[]>([])
let autoRefreshInterval: any = null
let lastRefreshTime = 0

function getGridColumns(total: number) {
  if (total <= 5) return 5
  let best = 5
  let minDiff = Infinity
  for (let cols = 5; cols <= 20; cols++) {
    const rows = Math.ceil(total / cols)
    const diff = Math.abs(cols - rows)
    if (diff < minDiff || (diff === minDiff && cols > best)) {
      best = cols
      minDiff = diff
    }
  }
  return best
}

const gridColumns = computed(() => getGridColumns(matrix.value.length))

async function fetchTypes() {
  const res = await fetchWithAuth('http://localhost:2525/loctypes')
  if (res.ok) {
    const data = await res.json()
    types.value = Array.isArray(data) ? data : []
  }
}
async function fetchLocations() {
  if (!selectedType.value) {
    locations.value = []
    return
  }
  const res = await fetchWithAuth(`http://localhost:2525/loctypes/${selectedType.value}`)
  if (res.ok) {
    const data = await res.json()
    locations.value = Array.isArray(data) ? data : []
    // Se houver apenas uma localidade, selecionar automaticamente
    if (locations.value.length === 1) {
      selectedLoc.value = locations.value[0].id
      showMatrix()
    }
  }
}

function showMatrix() {
  if (!selectedLoc.value) {
    matrix.value = []
    clearAutoRefresh()
    return
  }

  const loc = locations.value.find((l) => l.id == selectedLoc.value)
  if (!loc) return

  // Inicialmente todas amarelas
  matrix.value = Array(loc.capacity).fill('yellow')
  lastRefreshTime = Date.now()

  // Iniciar auto-refresh a cada 1 segundo
  startAutoRefresh()
}

async function fetchStatusData() {
  if (!selectedLoc.value) return

  const res = await fetchWithAuth(`http://localhost:2525/status/loc/${selectedLoc.value}`)
  if (res.ok) {
    const data = await res.json()
    const statusArray = Array.isArray(data) ? data : []

    // Obter a capacidade da localidade
    const loc = locations.value.find((l) => l.id == selectedLoc.value)
    if (!loc) return

    // Inicializar com amarelo (sem informação)
    const newMatrix = Array(loc.capacity).fill('yellow')

    // Atualizar baseado nos dados de status
    statusArray.forEach((item: any) => {
      const assetIndex = item.asset - 1 // asset começa em 1
      if (assetIndex >= 0 && assetIndex < newMatrix.length) {
        // NULL ou undefined -> Sem informação (yellow)
        if (item.status === null || item.status === undefined) {
          newMatrix[assetIndex] = 'yellow'
        } else if (item.status === 1) {
          // 1 -> Ocupado (red)
          newMatrix[assetIndex] = 'red'
        } else if (item.status === 0) {
          // 0 -> Disponível (green)
          newMatrix[assetIndex] = 'green'
        } else {
          // Qualquer outro valor desconhecido -> Sem informação
          newMatrix[assetIndex] = 'yellow'
        }
      }
    })

    matrix.value = newMatrix
  }
}

function startAutoRefresh() {
  clearAutoRefresh()
  // Buscar dados imediatamente ao iniciar
  fetchStatusData()
  // Depois, atualizar a cada 1 segundo
  autoRefreshInterval = setInterval(() => {
    if (selectedLoc.value) {
      fetchStatusData()
    }
  }, 1000)
}

function clearAutoRefresh() {
  if (autoRefreshInterval) {
    clearInterval(autoRefreshInterval)
    autoRefreshInterval = null
  }
}
const matrixRows = computed(() => {
  const arr = []
  const cols = gridColumns.value
  for (let i = 0; i < matrix.value.length; i += cols) {
    arr.push(matrix.value.slice(i, i + cols))
  }
  return arr
})

onMounted(() => {
  fetchTypes()
})

import { onUnmounted } from 'vue'
onUnmounted(() => {
  clearAutoRefresh()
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
.status-form {
  margin-bottom: 2rem;
  display: flex;
  gap: 2rem;
  align-items: center;
}
.form-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}
select {
  background: #232a36;
  color: #e0e6ed;
  border: 1px solid #4f8cff33;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 1rem;
}
.matrix-container {
  margin: 2rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.matrix-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.7rem;
}
.matrix-cell {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: bold;
  background: #ffb84f;
  color: #232a36;
  border: 2px solid #232a36;
}
.matrix-cell.red {
  background: #ff4f4f;
  color: #fff;
}
.matrix-cell.green {
  background: #4f8c4f;
  color: #fff;
}
.matrix-cell.yellow {
  background: #ffb84f;
  color: #232a36;
}
.legend {
  margin-top: 1rem;
  display: flex;
  gap: 1.5rem;
  justify-content: center;
}
.legend-circle {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: inline-block;
  border: 2px solid #444b5a;
}
.legend-circle.green {
  background: #2ecc40;
  border-color: #2ecc40;
}
.legend-circle.yellow {
  background: #ffd600;
  border-color: #ffd600;
}
.legend-circle.red {
  background: #e74c3c;
  border-color: #e74c3c;
}
</style>
