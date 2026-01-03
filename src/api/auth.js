import { apiFetch } from './client'

export async function login(email, password) {
  return apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function me() {
  return apiFetch('/me')
}
