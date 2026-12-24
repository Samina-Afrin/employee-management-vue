<template>
  <main class="login-wrapper">
    <div class="login-bg-shape login-bg-shape-1" aria-hidden="true"></div>
    <div class="login-bg-shape login-bg-shape-2" aria-hidden="true"></div>

    <section class="login-card" aria-labelledby="login-title">
      <a class="login-brand" href="#" @click.prevent>
        <i class="bi bi-asterisk" aria-hidden="true"></i>
        <span>Employee Management</span>
      </a>

      <h1 id="login-title" class="login-title">Employee Login</h1>
      <p class="login-subtitle">Sign in to access your employee workspace.</p>

      <form @submit.prevent="submitLogin">
        <div
          v-if="formError"
          class="alert alert-danger py-2"
          role="alert"
        >
          {{ formError }}
        </div>

        <div class="login-form-group">
          <label class="login-form-label" for="employee-identity">
            Employee ID or Email
          </label>
          <div class="login-input-group">
            <i class="bi bi-person input-icon" aria-hidden="true"></i>
            <input
              id="employee-identity"
              class="login-input"
              type="text"
              v-model="identifier"
              name="identifier"
              placeholder="Enter your employee ID or email"
              autocomplete="username"
              :disabled="submitting"
              required
            >
          </div>
        </div>

        <div class="login-form-group">
          <label class="login-form-label" for="employee-password">Password</label>
          <div class="login-input-group">
            <i class="bi bi-lock input-icon" aria-hidden="true"></i>
            <input
              id="employee-password"
              class="login-input login-input-password"
              :type="showPassword ? 'text' : 'password'"
              v-model="password"
              name="password"
              placeholder="Enter your password"
              autocomplete="current-password"
              :disabled="submitting"
              required
            >
            <button
              class="password-toggle-btn"
              type="button"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              :disabled="submitting"
              @click="togglePasswordVisibility"
            >
              <i
                :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"
                aria-hidden="true"
              ></i>
            </button>
          </div>
        </div>

        <div class="login-options">
          <label class="custom-control-label" for="remember-employee">
            <input
              id="remember-employee"
              class="custom-checkbox-input"
              type="checkbox"
              v-model="remember"
              name="remember"
              :disabled="submitting"
            >
            <span>Remember Me</span>
          </label>

          <a class="forgot-password-link" href="#" @click.prevent>
            Forgot Password?
          </a>
        </div>

        <button class="btn-login" type="submit" :disabled="submitting">
          <span>{{ submitting ? 'Signing in...' : 'Login' }}</span>
          <i
            :class="submitting ? 'bi bi-arrow-repeat' : 'bi bi-arrow-right'"
            aria-hidden="true"
          ></i>
        </button>
      </form>

      <p class="login-footer-text mt-4">
        Employee access portal
      </p>
    </section>
  </main>
</template>

<script>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

export default {
  name: 'EmployeeLogin',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const auth = useAuthStore()
    const identifier = ref('')
    const password = ref('')
    const remember = ref(false)
    const showPassword = ref(false)
    const submitting = ref(false)
    const formError = ref(
      route.query.apiUnavailable
        ? 'Unable to reach the authentication server. Please try again.'
        : ''
    )

    const togglePasswordVisibility = () => {
      showPassword.value = !showPassword.value
    }

    const submitLogin = async () => {
      if (submitting.value) {
        return
      }

      submitting.value = true
      formError.value = ''

      try {
        await auth.login({
          identifier: identifier.value,
          password: password.value,
          remember: remember.value
        })

        const redirect = route.query.redirect
        const destination = typeof redirect === 'string'
          && redirect.startsWith('/')
          && !redirect.startsWith('//')
          ? redirect
          : { name: 'dashboard' }

        await router.replace(destination)
      } catch (error) {
        const response = error.response

        if (response?.status === 401) {
          formError.value = response.data?.message || 'The identifier or password is incorrect.'
        } else if (response?.status === 422) {
          const validationErrors = response.data?.errors || {}
          formError.value = Object.values(validationErrors).flat()[0]
            || response.data?.message
            || 'Please check the information you entered.'
        } else if (!response) {
          formError.value = 'Unable to reach the authentication server. Please try again.'
        } else {
          formError.value = response.data?.message || 'Login could not be completed. Please try again.'
        }
      } finally {
        submitting.value = false
      }
    }

    return {
      formError,
      identifier,
      password,
      remember,
      submitting,
      submitLogin,
      showPassword,
      togglePasswordVisibility
    }
  }
}
</script>

<style scoped>
@media (max-width: 400px) {
  .login-card {
    padding: 1.75rem;
  }

  .login-options {
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
}
</style>
