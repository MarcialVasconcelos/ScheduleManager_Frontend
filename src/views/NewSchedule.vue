<script setup lang="ts">
import { ref, watch, computed, onMounted, onActivated } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import { useRouter } from 'vue-router'
import { fetchWithAuth, requireAuth, getUser } from '../utils/auth'

const router = useRouter()

// Dynamic types and locations
const types = ref<string[]>([])
const locations = ref<{ id: number; type: string; name: string; capacity: number }[]>([])
const selectedType = ref('')
const selectedLocation = ref('')

// Dates and times
const startDate = ref(new Date().toISOString().split('T')[0]) // Data atual no formato YYYY-MM-DD
const startTime = ref('00:00')
const endDate = ref(new Date().toISOString().split('T')[0])
const endTime = ref('01:00')

// Spot popup
const statusArray = ref<number[] | null>(null)
const isPopupOpen = ref(false)
const selectedSpot = ref<number | null>(null)

// Carregar tipos ao iniciar
async function loadTypes() {
    console.log('Buscando tipos...')
    try {
    const res = await fetchWithAuth('http://localhost:2525/loctypes')
    const arr = await res.json()
    types.value = arr
    console.log('Tipos recebidos:', arr)
  } catch (err) {
    console.error('Erro ao buscar tipos:', err)
  }
}

onMounted(() => {
  if (!requireAuth(router)) return
  loadTypes()
})
onActivated(() => {
  if (!requireAuth(router)) return
  loadTypes()
})

// Carregar locais ao mudar tipo
watch(selectedType, async (newType) => {
  locations.value = []
  selectedLocation.value = ''
  selectedSpot.value = null
  if (!newType) return
  try {
    const res = await fetchWithAuth(`http://localhost:2525/loctypes/${newType}`)
    const arr = await res.json()
    if (Array.isArray(arr) && arr.length && typeof arr[0] === 'string') {
      // O backend retornou um array de strings para locais
      console.error('O backend retornou um array de strings para locais:', arr)
      locations.value = arr.map((name, idx) => ({ id: idx + 1, type: newType, name, capacity: 0 }))
    } else {
      locations.value = arr
    }
    console.log('Locais recebidos:', locations.value)
  } catch (err) {
    console.error('Erro ao buscar locais:', err)
  }
})

watch(selectedLocation, () => {
  selectedSpot.value = null
})

// Abrir popup de vagas
async function openSpotPopup() {
  if (
    !selectedLocation.value ||
    !startDate.value ||
    !startTime.value ||
    !endDate.value ||
    !endTime.value
  ) {
    alert('Selecione tipo, local, datas e horários!')
    return
  }
  // Buscar status das vagas
  try {
    const params = new URLSearchParams({
      locID: String(selectedLocation.value),
      startDaT: startDate.value + ' ' + startTime.value + ':00',
      endDaT: endDate.value + ' ' + endTime.value + ':00',
    })
    const res = await fetchWithAuth(`http://localhost:2525/schedules/status?${params.toString()}`)
    const arr = await res.json()
    statusArray.value = arr
    isPopupOpen.value = true
    console.log('Status das vagas:', arr)
  } catch (err) {
    console.error('Erro ao buscar status das vagas:', err)
  }
}

function selectSpot(idx: number) {
  selectedSpot.value = idx + 1
  isPopupOpen.value = false
  console.log('Vaga selecionada:', idx + 1)
}

const popupMessage = ref<string | null>(null)
const popupType = ref<'success' | 'error' | null>(null)
const popupVisible = ref(false)
let popupTimeout: ReturnType<typeof setTimeout> | null = null

function showPopupMessage(message: string, type: 'success' | 'error') {
  popupMessage.value = message
  popupType.value = type
  popupVisible.value = true
  if (popupTimeout) clearTimeout(popupTimeout)
  popupTimeout = setTimeout(() => {
    popupVisible.value = false
    setTimeout(() => {
      popupMessage.value = null
      popupType.value = null
    }, 500) // tempo do fade
  }, 5000)
}

function closePopupMessage() {
  popupVisible.value = false
  if (popupTimeout) clearTimeout(popupTimeout)
  setTimeout(() => {
    popupMessage.value = null
    popupType.value = null
  }, 500)
}

async function createReservation() {
  if (
    !selectedLocation.value ||
    !selectedSpot.value ||
    !startDate.value ||
    !startTime.value ||
    !endDate.value ||
    !endTime.value
  ) {
    alert('Preencha todos os campos!')
    return
  }
  // Monta o formato ISO 8601 (ex: 2023-10-01T09:00:00.000Z)
  const startDaT = new Date(startDate.value + 'T' + startTime.value + ':00Z').toISOString()
  const endDaT = new Date(endDate.value + 'T' + endTime.value + ':00Z').toISOString()
  const user = getUser()
  if (!user) {
    alert('Usuário não encontrado. Faça login novamente.')
    // router.push('/login')
    return
  }
  const body = {
    locID: Number(selectedLocation.value),
    userID: user,
    asset: selectedSpot.value,
    startDaT,
    endDaT,
  }
  try {
    const res = await fetchWithAuth('http://localhost:2525/schedules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const result = await res.json()
    if (res.ok) {
      showPopupMessage(result.message || 'Reserva criada com sucesso!', 'success')
    } else {
      showPopupMessage(result.message || 'Erro ao criar reserva.', 'error')
    }
    selectedSpot.value = null
  } catch (err: any) {
    showPopupMessage(err?.message || 'Erro ao criar reserva.', 'error')
    console.error('Erro ao criar reserva:', err)
  }
}

// Dynamic calculation of columns for the spot grid
const spotGridColumns = computed(() => {
  const total = statusArray.value?.length || 0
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
})
</script>

<template>
  <div class="main-menu">
    <AppHeader />
    <div class="app-center">
      <form class="simple-form" @submit.prevent="createReservation">
        <label>
          Tipo:
          <select v-model="selectedType" @click="loadTypes">
            <option value="" disabled>Selecione</option>
            <option v-for="t in types" :key="t" :value="t">{{ t }}</option>
          </select>
        </label>
        <label>
          Local:
          <select v-model="selectedLocation" :disabled="!selectedType">
            <option value="" disabled>Selecione</option>
            <option v-for="l in locations" :key="l.id" :value="l.id">{{ l.name }}</option>
          </select>
        </label>
        <label>
          Início:
          <input type="date" v-model="startDate" />
          <input type="time" v-model="startTime" step="60" pattern="[0-9]{2}:[0-9]{2}" />
        </label>
        <label>
          Fim:
          <input type="date" v-model="endDate" />
          <input type="time" v-model="endTime" step="60" pattern="[0-9]{2}:[0-9]{2}" />
        </label>
        <div>
          <span>Selecione a vaga: </span>
          <button v-if="!selectedSpot" type="button" @click="openSpotPopup">
            Escolher vaga
          </button>
          <span
            v-else
            class="vaga-selecionada"
            @click="openSpotPopup"
            style="cursor: pointer; display: inline-block"
          >
            Vaga {{ selectedSpot }}
          </span>
        </div>
        <button type="submit">Criar reserva</button>
      </form>
      <div v-if="isPopupOpen" class="popup-vagas">
        <div class="popup-content">
          <h3>Selecione a vaga</h3>
          <div
            class="status-grid"
            :style="{
              gridTemplateColumns: `repeat(${spotGridColumns}, 1fr)` ,
              justifyContent: 'center'
            }"
          >
            <div
              v-for="(val, idx) in statusArray"
              :key="idx"
              class="status-box"
              :class="val === 1 ? 'green' : val === 2 ? 'yellow' : 'red'"
              @click="val !== 0 ? selectSpot(idx) : null"
              :style="val !== 0 ? 'cursor:pointer' : 'cursor:not-allowed;pointer-events:none'"
            >
              {{ idx + 1 }}
            </div>
          </div>
          <div class="legend" style="margin-top: 1rem; display: flex; gap: 1.5rem; justify-content: center;">
            <span style="display: flex; align-items: center; gap: 0.4rem;">
              <span class="legend-circle green"></span> <span style="color:#2ecc40;font-weight:bold">Disponível</span>
            </span>
            <span style="display: flex; align-items: center; gap: 0.4rem;">
              <span class="legend-circle yellow"></span> <span style="color:#ffd600;font-weight:bold">Pendente</span>
            </span>
            <span style="display: flex; align-items: center; gap: 0.4rem;">
              <span class="legend-circle red"></span> <span style="color:#e74c3c;font-weight:bold">Ocupado</span>
            </span>
          </div>
          <button @click="isPopupOpen = false">Fechar</button>
        </div>
      </div>
      <div
        v-if="popupMessage"
        class="popup-message"
        :class="[popupType === 'success' ? 'green' : 'red', popupVisible ? 'fade-in' : 'fade-out']"
      >
        {{ popupMessage }}
        <button class="close-btn" @click="closePopupMessage">×</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
:global(body), :global(html) {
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
}
.main-header h1 {
  font-size: 2rem;
  margin: 0;
  padding: 0;
  line-height: 1.1;
  max-width: 100vw;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  height: 90px;
  display: flex;
  align-items: center;
}
.main-menu,
.app-center {
  min-height: calc(100vh - 110px);
  margin-top: 110px;
}
.app-center {
  position: relative;
  width: 100vw;
  min-height: 0;
  height: calc(100vh - 110px);
  display: flex;
  align-items: center;
  justify-content: center;
  background: #181c24;
  margin-top: 0;
}

.simple-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  background: #232a36;
  padding: 2rem 2.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.18);
  min-width: 320px;
}
.simple-form label {
  display: flex;
  flex-direction: column;
  font-weight: 500;
  color: #e0e6ed;
}
.simple-form input,
.simple-form select {
  margin-top: 0.3rem;
  padding: 0.5rem;
  border: 1px solid #444b5a;
  border-radius: 6px;
  font-size: 1rem;
  background: #181c24;
  color: #e0e6ed;
}
.simple-form input:focus,
.simple-form select:focus {
  outline: 2px solid #4f8cff;
  border-color: #4f8cff;
}
.simple-form button {
  margin-top: 1rem;
  padding: 0.7rem;
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
}
.simple-form button:hover {
  background: #3766b1;
}

.vaga-selecionada {
  font-weight: bold;
  color: #4f8cff;
  margin-left: 0.5rem;
}
.popup-vagas {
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
.popup-content {
  background: #232a36;
  padding: 2rem;
  border-radius: 12px;
  min-width: 320px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.popup-content h3 {
  margin-bottom: 1rem;
  color: #e0e6ed;
}
.popup-content button {
  margin-top: 1.5rem;
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  padding: 0.7rem 1.2rem;
  cursor: pointer;
}

.status-view {
  position: relative;
  background: #232a36;
  padding: 2rem 2.5rem 1.5rem 2.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.18);
  min-width: 320px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.back-btn {
  position: absolute;
  top: 1rem;
  left: 1rem;
  background: transparent;
  border: none;
  color: #4f8cff;
  font-size: 2rem;
  cursor: pointer;
  padding: 0;
}
.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(40px, 1fr));
  gap: 0.5rem;
  margin-top: 2.5rem;
  width: 100%;
  justify-content: flex-start;
}
.status-box {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.1rem;
  border-radius: 6px;
  background: #232a36;
  border: 2px solid #444b5a;
  color: #e0e6ed;
  transition:
    background 0.2s,
    color 0.2s;
}
.status-box.green {
  background: #2ecc40;
  color: #fff;
  border-color: #2ecc40;
}
.status-box.yellow {
  background: #ffd600;
  color: #232a36;
  border-color: #ffd600;
}
.status-box.red {
  background: #e74c3c;
  color: #fff;
  border-color: #e74c3c;
}
.popup-message {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #232a36;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 250px;
  opacity: 1;
  transition: opacity 0.5s;
}
.popup-message.fade-in {
  opacity: 1;
}
.popup-message.fade-out {
  opacity: 0;
}
.close-btn {
  background: transparent;
  border: none;
  color: inherit;
  font-size: 1.2rem;
  cursor: pointer;
  margin-left: 0.5rem;
}
@media (max-width: 480px) {
  .simple-form,
  .status-view {
    min-width: 0;
    width: 100vw;
    padding: 1rem 0.5rem 1rem 0.5rem;
    border-radius: 0;
    box-shadow: none;
  }
  .app-center {
    padding: 0;
  }
  .status-grid {
    grid-template-columns: repeat(auto-fit, minmax(32px, 1fr));
    margin-top: 2.5rem;
    gap: 0.3rem;
  }
  .status-box {
    width: 32px;
    height: 32px;
    font-size: 1rem;
  }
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
