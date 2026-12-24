import http from './http'

export async function login(credentials) {
  await http.get('/sanctum/csrf-cookie')
  const { data } = await http.post('/api/login', credentials)

  return data.user
}

export async function fetchCurrentUser() {
  const { data } = await http.get('/api/user')

  return data.user
}

export async function logout() {
  await http.post('/api/logout')
}
