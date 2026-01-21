<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'

const router = useRouter()

// Login
const loginEmail = ref('')
const loginPassword = ref('')
const loginError = ref('')

// Cadastro
const regName = ref('')
const regLastName = ref('')
const regEmail = ref('')
const regPassword = ref('')
const regError = ref('')

const isLoading = ref(false)

async function handleLogin() {
  loginError.value = ''
  isLoading.value = true
  try {
    const res = await fetch('http://localhost:2525/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail.value, password: loginPassword.value })
    })
    const data = await res.json()
    if (res.ok && data.token && data.user) {
      let user = data.user
      // Normaliza o campo id
      if (!user.id) {
        if (user._id) user.id = user._id
        else if (user.userID) user.id = user.userID
      }
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', data.user)
      localStorage.setItem('admin', data.admin)
    //   console.log('Usuário logado', JSON.stringify(user))
      router.push('/')
    } else {
      loginError.value = data.message || 'Falha no login'
    }
  } catch (e: any) {
    loginError.value = e?.message || 'Erro ao conectar ao servidor'
  } finally {
    isLoading.value = false
  }
}

async function handleRegister() {
  regError.value = ''
  isLoading.value = true
  try {
    const res = await fetch('http://localhost:2525/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: regName.value,
        lastName: regLastName.value,
        email: regEmail.value,
        password: regPassword.value
      })
    })
    let data
    const contentType = res.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      data = await res.json()
    } else {
      const text = await res.text()
      data = { message: text }
    }
    if (res.ok) {
      // Após cadastro, faz login automático
      loginEmail.value = regEmail.value
      loginPassword.value = regPassword.value
      await handleLogin()
    } else {
      regError.value = data.message || 'Erro ao cadastrar usuário'
    }
  } catch (e: any) {
    regError.value = e?.message || 'Erro ao conectar ao servidor'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <div class="login-page">
      <div class="login-container">
        <div class="form-box">
          <h2>Login</h2>
          <form @submit.prevent="handleLogin">
            <label>Email</label>
            <input v-model="loginEmail" type="email" required autocomplete="username" />
            <label>Senha</label>
            <input v-model="loginPassword" type="password" required autocomplete="current-password" />
            <button type="submit" :disabled="isLoading">Entrar</button>
            <div v-if="loginError" class="error-msg">{{ loginError }}</div>
          </form>
        </div>
        <div class="divider"></div>
        <div class="form-box">
          <h2>Cadastrar</h2>
          <form @submit.prevent="handleRegister">
            <label>Nome</label>
            <input v-model="regName" type="text" required />
            <label>Sobrenome</label>
            <input v-model="regLastName" type="text" required />
            <label>Email</label>
            <input v-model="regEmail" type="email" required autocomplete="username" />
            <label>Senha</label>
            <input v-model="regPassword" type="password" required autocomplete="new-password" />
            <button type="submit" :disabled="isLoading">Cadastrar</button>
            <div v-if="regError" class="error-msg">{{ regError }}</div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #181c24;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100vw;
  min-width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: auto;
  z-index: 0;
}
.login-container {
  display: flex;
  background: #232a36;
  border-radius: 14px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.18);
  padding: 2.5rem 2rem;
  gap: 2.5rem;
  min-width: 400px;
  max-width: 700px;
  justify-content: center;
  align-items: center;
  margin: 0 auto;
}
.form-box {
  display: flex;
  flex-direction: column;
  min-width: 240px;
  gap: 0.7rem;
  align-items: center;
}
.form-box h2 {
  color: #4f8cff;
  margin-bottom: 0.7rem;
}
.form-box label {
  color: #e0e6ed;
  font-weight: 500;
  margin-top: 0.5rem;
  align-self: flex-start;
  display: block;
  margin-bottom: 0.1rem;
}
.form-box input {
  margin-top: 0.2rem;
  margin-bottom: 0.5rem;
  padding: 0.5rem;
  border: 1px solid #444b5a;
  border-radius: 6px;
  font-size: 1rem;
  background: #181c24;
  color: #e0e6ed;
  width: 220px;
  display: block;
}
.form-box button {
  margin-top: 1rem;
  padding: 0.7rem;
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
  width: 100%;
}
.form-box button:disabled {
  background: #888;
  cursor: not-allowed;
}
.divider {
  width: 2px;
  background: #444b5a;
  margin: 0 1.5rem;
  border-radius: 2px;
  height: 320px;
}
.error-msg {
  color: #e74c3c;
  margin-top: 0.7rem;
  font-size: 0.98rem;
}
@media (max-width: 700px) {
  .login-container {
    flex-direction: column;
    min-width: 0;
    max-width: 95vw;
    padding: 1.2rem 0.5rem;
    gap: 1.5rem;
  }
  .divider {
    display: none;
  }
  .form-box input {
    width: 100%;
    min-width: 0;
  }
}
</style>
