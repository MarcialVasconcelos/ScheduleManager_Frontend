// src/utils/auth.ts

import { useRouter } from 'vue-router'

export function getToken() {
  return localStorage.getItem('token')
}

export function getUser() {
  const userStr = localStorage.getItem('user')
  if (!userStr) return null
  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}

export function requireAuth(router: ReturnType<typeof useRouter>) {
  const token = getToken()
  if (!token) {
    router.push('/login')
    return false
  }
  return true
}

export async function fetchWithAuth(input: RequestInfo, init: RequestInit = {}) {
  const token = getToken()
  // Ensure headers is always a Headers object for consistency
  let headers: Headers
  if (init.headers instanceof Headers) {
    headers = init.headers
  } else {
    headers = new Headers(init.headers || {})
  }
  headers.set('Authorization', `Bearer ${token}`)
  init.headers = headers

  const res = await fetch(input, init)
  if (res.status === 401 || res.status === 403) {
    // Token inválido ou expirado, força logout
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }
  return res
}
