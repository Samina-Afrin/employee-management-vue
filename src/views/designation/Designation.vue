<template>
  <section class="container-fluid pt-3 designation-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Designation</h1>
        <p class="page-subtitle">View the designation assigned to your employee profile.</p>
      </div>

      <button
        class="btn designation-refresh-button"
        type="button"
        :disabled="isLoading"
        @click="loadDesignation"
      >
        <i class="bi bi-arrow-clockwise me-2" aria-hidden="true"></i>
        Refresh
      </button>
    </div>

    <nav class="designation-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Designation</span>
    </nav>

    <section
      v-if="isLoading"
      class="card designation-state-card"
      role="status"
      aria-live="polite"
    >
      <div class="designation-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading your designation</h2>
        <p>Please wait while we retrieve your assigned designation.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card designation-state-card" role="alert">
      <div class="designation-state">
        <div class="designation-state-icon" aria-hidden="true">
          <i :class="isEmptyDesignation ? 'bi bi-person-badge' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>{{ isEmptyDesignation ? 'Designation not assigned' : 'Unable to load designation' }}</h2>
        <p>{{ errorMessage }}</p>
        <button
          class="btn designation-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadDesignation"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Try again
        </button>
      </div>
    </section>

    <section v-else-if="designation" class="card designation-info-card">
      <div class="card-header designation-section-header">
        <div class="designation-section-icon" aria-hidden="true">
          <i class="bi bi-person-badge-fill"></i>
        </div>
        <h2 class="card-title">Your Designation</h2>
      </div>

      <div class="designation-content">
        <div class="designation-identity">
          <p class="designation-eyebrow">Assigned designation</p>
          <h2>{{ displayValue(designation.designation_name) }}</h2>
          <span class="designation-code">
            <i class="bi bi-hash me-1" aria-hidden="true"></i>
            {{ displayValue(designation.designation_code) }}
          </span>
        </div>

        <div class="designation-description">
          <h3>
            <i class="bi bi-card-text me-2" aria-hidden="true"></i>
            Description
          </h3>
          <p>{{ displayValue(designation.description) }}</p>
        </div>
      </div>
    </section>
  </section>
</template>

<script>
import { onMounted, ref } from 'vue'
import {
  designationErrorMessage,
  getMyDesignation
} from '../../services/designationService'

const INVALID_RESPONSE_MESSAGE = 'The designation response was invalid.'

export default {
  name: 'DesignationView',
  setup() {
    const designation = ref(null)
    const isLoading = ref(true)
    const errorMessage = ref('')
    const isEmptyDesignation = ref(false)

    const displayValue = (value) => {
      if (value === null || value === undefined) {
        return 'Not provided'
      }

      if (typeof value === 'string' && value.trim() === '') {
        return 'Not provided'
      }

      return value
    }

    async function loadDesignation() {
      isLoading.value = true
      errorMessage.value = ''
      isEmptyDesignation.value = false

      try {
        const result = await getMyDesignation()

        if (!result || typeof result !== 'object' || Array.isArray(result)) {
          throw new Error(INVALID_RESPONSE_MESSAGE)
        }

        designation.value = result
      } catch (error) {
        designation.value = null

        if (error.response?.status === 404) {
          isEmptyDesignation.value = true
        }

        errorMessage.value = error.response
          ? designationErrorMessage(error, 'The designation could not be loaded.')
          : error.message === INVALID_RESPONSE_MESSAGE
            ? error.message
            : 'Unable to reach the server. Check your connection and try again.'
      } finally {
        isLoading.value = false
      }
    }

    onMounted(loadDesignation)

    return {
      designation,
      displayValue,
      errorMessage,
      isEmptyDesignation,
      isLoading,
      loadDesignation
    }
  }
}
</script>

<style scoped>
.designation-page {
  padding-bottom: 2rem;
}

.designation-refresh-button,
.designation-primary-button {
  border-radius: var(--radius-md);
  font-weight: 700;
  padding: 0.7rem 1rem;
}

.designation-refresh-button {
  background: var(--card-background);
  border: 1px solid var(--border-light);
  color: var(--brand-forest-medium);
}

.designation-refresh-button:hover {
  background: var(--brand-lime-translucent);
  border-color: var(--brand-lime);
  color: var(--brand-forest-dark);
}

.designation-primary-button {
  background: var(--brand-forest-medium);
  border: 1px solid var(--brand-forest-medium);
  color: #fff;
}

.designation-primary-button:hover {
  background: var(--brand-forest-dark);
  border-color: var(--brand-forest-dark);
  color: #fff;
}

.designation-breadcrumb {
  align-items: center;
  color: var(--text-muted-green);
  display: flex;
  font-size: 0.85rem;
  gap: 0.65rem;
  margin-bottom: 1.25rem;
}

.designation-breadcrumb a {
  color: var(--brand-forest-medium);
  text-decoration: none;
}

.designation-info-card {
  background:
    radial-gradient(circle at 90% 10%, var(--brand-lime-translucent), transparent 28%),
    linear-gradient(120deg, #fff, #f7faf8);
}

.designation-section-header {
  align-items: center;
  display: flex;
  gap: 0.85rem;
}

.designation-section-icon,
.designation-state-icon {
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

.designation-section-icon i {
  font-size: 1.1rem;
}

.designation-content {
  display: grid;
  gap: 1.5rem;
  padding: 1.5rem;
}

.designation-identity h2 {
  font-size: clamp(1.4rem, 3vw, 1.9rem);
  overflow-wrap: anywhere;
}

.designation-eyebrow {
  color: var(--text-muted-green);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  margin-bottom: 0.35rem;
  text-transform: uppercase;
}

.designation-code {
  background: var(--brand-lime-translucent);
  border-radius: 50rem;
  color: var(--brand-forest-medium);
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 800;
  padding: 0.45rem 0.8rem;
}

.designation-description {
  border-top: 1px solid var(--border-light);
  padding-top: 1.25rem;
}

.designation-description h3 {
  color: var(--text-muted-green);
  font-size: 0.85rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.designation-description p {
  color: var(--text-main);
  line-height: 1.7;
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.designation-state-card {
  min-height: 300px;
}

.designation-state {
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

.designation-state h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.designation-state p {
  color: var(--text-muted-green);
  margin-bottom: 1.25rem;
}

.designation-state-icon {
  border-radius: 50%;
  font-size: 1.5rem;
  height: 58px;
  width: 58px;
}

@media (max-width: 767.98px) {
  .designation-page .page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 1rem;
  }
}
</style>
