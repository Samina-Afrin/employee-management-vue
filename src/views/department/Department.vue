<template>
  <section class="container-fluid pt-3 department-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Department</h1>
        <p class="page-subtitle">View the department assigned to your employee profile.</p>
      </div>

      <button
        class="btn department-refresh-button"
        type="button"
        :disabled="isLoading"
        @click="loadDepartment"
      >
        <i class="bi bi-arrow-clockwise me-2" aria-hidden="true"></i>
        Refresh
      </button>
    </div>

    <nav class="department-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Department</span>
    </nav>

    <section v-if="isLoading" class="card department-state-card" role="status" aria-live="polite">
      <div class="department-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading your department</h2>
        <p>Please wait while we retrieve your assigned department.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card department-state-card" role="alert">
      <div class="department-state">
        <div class="department-state-icon" aria-hidden="true">
          <i :class="isEmptyDepartment ? 'bi bi-building-exclamation' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>{{ isEmptyDepartment ? 'Department not assigned' : 'Unable to load department' }}</h2>
        <p>{{ errorMessage }}</p>
        <button
          class="btn department-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadDepartment"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Try again
        </button>
      </div>
    </section>

    <section v-else-if="department" class="card department-info-card">
      <div class="card-header department-section-header">
        <div class="department-section-icon" aria-hidden="true">
          <i class="bi bi-building"></i>
        </div>
        <h2 class="card-title">Your Department</h2>
      </div>

      <div class="department-content">
        <div class="department-identity">
          <p class="department-eyebrow">Assigned department</p>
          <h2>{{ displayValue(department.department_name) }}</h2>
          <span class="department-code">
            <i class="bi bi-hash me-1" aria-hidden="true"></i>
            {{ displayValue(department.department_code) }}
          </span>
        </div>

        <div class="department-description">
          <h3>
            <i class="bi bi-card-text me-2" aria-hidden="true"></i>
            Description
          </h3>
          <p>{{ displayValue(department.description) }}</p>
        </div>
      </div>
    </section>
  </section>
</template>

<script>
import { onMounted, ref } from 'vue'
import {
  departmentErrorMessage,
  getMyDepartment
} from '../../services/departmentService'

const INVALID_RESPONSE_MESSAGE = 'The department response was invalid.'

export default {
  name: 'DepartmentView',
  setup() {
    const department = ref(null)
    const isLoading = ref(true)
    const errorMessage = ref('')
    const isEmptyDepartment = ref(false)

    const displayValue = (value) => {
      if (value === null || value === undefined) {
        return 'Not provided'
      }

      if (typeof value === 'string' && value.trim() === '') {
        return 'Not provided'
      }

      return value
    }

    async function loadDepartment() {
      isLoading.value = true
      errorMessage.value = ''
      isEmptyDepartment.value = false

      try {
        const result = await getMyDepartment()

        if (!result || typeof result !== 'object' || Array.isArray(result)) {
          throw new Error(INVALID_RESPONSE_MESSAGE)
        }

        department.value = result
      } catch (error) {
        department.value = null

        if (error.response?.status === 404) {
          isEmptyDepartment.value = true
        }

        errorMessage.value = error.response
          ? departmentErrorMessage(error, 'The department could not be loaded.')
          : error.message === INVALID_RESPONSE_MESSAGE
            ? error.message
            : 'Unable to reach the server. Check your connection and try again.'
      } finally {
        isLoading.value = false
      }
    }

    onMounted(loadDepartment)

    return {
      department,
      displayValue,
      errorMessage,
      isEmptyDepartment,
      isLoading,
      loadDepartment
    }
  }
}
</script>

<style scoped>
.department-page {
  padding-bottom: 2rem;
}

.department-refresh-button,
.department-primary-button {
  border-radius: var(--radius-md);
  font-weight: 700;
  padding: 0.7rem 1rem;
}

.department-refresh-button {
  background: var(--card-background);
  border: 1px solid var(--border-light);
  color: var(--brand-forest-medium);
}

.department-refresh-button:hover {
  background: var(--brand-lime-translucent);
  border-color: var(--brand-lime);
  color: var(--brand-forest-dark);
}

.department-primary-button {
  background: var(--brand-forest-medium);
  border: 1px solid var(--brand-forest-medium);
  color: #fff;
}

.department-primary-button:hover {
  background: var(--brand-forest-dark);
  border-color: var(--brand-forest-dark);
  color: #fff;
}

.department-breadcrumb {
  align-items: center;
  color: var(--text-muted-green);
  display: flex;
  font-size: 0.85rem;
  gap: 0.65rem;
  margin-bottom: 1.25rem;
}

.department-breadcrumb a {
  color: var(--brand-forest-medium);
  text-decoration: none;
}

.department-info-card {
  background:
    radial-gradient(circle at 90% 10%, var(--brand-lime-translucent), transparent 28%),
    linear-gradient(120deg, #fff, #f7faf8);
}

.department-section-header {
  align-items: center;
  display: flex;
  gap: 0.85rem;
}

.department-section-icon,
.department-state-icon {
  align-items: center;
  background: var(--brand-lime-translucent);
  border-radius: var(--radius-md);
  color: var(--brand-forest-medium);
  display: flex;
  flex: 0 0 42px;
  height: 42px;
  justify-content: center;
  width: 42px;
}

.department-section-icon i {
  font-size: 1.1rem;
}

.department-content {
  display: grid;
  gap: 1.5rem;
  padding: 1.5rem;
}

.department-identity h2 {
  font-size: clamp(1.4rem, 3vw, 1.9rem);
  overflow-wrap: anywhere;
}

.department-eyebrow {
  color: var(--text-muted-green);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  margin-bottom: 0.35rem;
  text-transform: uppercase;
}

.department-code {
  background: var(--brand-lime-translucent);
  border-radius: 50rem;
  color: var(--brand-forest-medium);
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 800;
  padding: 0.45rem 0.8rem;
}

.department-description {
  border-top: 1px solid var(--border-light);
  padding-top: 1.25rem;
}

.department-description h3 {
  color: var(--text-muted-green);
  font-size: 0.85rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.department-description p {
  color: var(--text-main);
  line-height: 1.7;
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.department-state-card {
  min-height: 300px;
}

.department-state {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: auto;
  max-width: 460px;
  min-height: 250px;
  padding: 1.25rem;
  text-align: center;
}

.department-state h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.department-state p {
  color: var(--text-muted-green);
  margin-bottom: 1.25rem;
}

.department-state-icon {
  border-radius: 50%;
  font-size: 1.5rem;
  height: 58px;
  width: 58px;
}

@media (max-width: 767.98px) {
  .department-page .page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 1rem;
  }
}
</style>
