import { ref } from 'vue'
import { defineStore } from 'pinia'
import {
  fetchCurrentUser,
  login as requestLogin,
  logout as requestLogout
} from '../services/authService'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const initialized = ref(false)
  let restorationRequest

  async function restoreSession() {
    if (initialized.value) {
      return user.value
    }

    if (!restorationRequest) {
      restorationRequest = fetchCurrentUser()
        .then((currentUser) => {
          user.value = currentUser
          initialized.value = true
          return currentUser
        })
        .catch((error) => {
          if (error.response?.status === 401) {
            user.value = null
            initialized.value = true
            return null
          }

          throw error
        })
        .finally(() => {
          restorationRequest = null
        })
    }

    return restorationRequest
  }

  async function login(credentials) {
    user.value = await requestLogin(credentials)
    initialized.value = true

    return user.value
  }

  async function logout() {
    await requestLogout()
    user.value = null
    initialized.value = true
  }

  return {
    initialized,
    login,
    logout,
    restoreSession,
    user
  }
})
