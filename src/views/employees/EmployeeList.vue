<template>
  <section class="container-fluid pt-3 employee-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Employee</h1>
        <p class="page-subtitle">View your employee profile and employment information.</p>
      </div>
    </div>

    <nav class="employee-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Employee</span>
    </nav>

    <section v-if="isLoading" class="card employee-state-card" role="status" aria-live="polite">
      <div class="employee-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading employee profile</h2>
        <p>Please wait while your profile is retrieved.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card employee-state-card" role="alert">
      <div class="employee-state">
        <div class="employee-state-icon" aria-hidden="true">
          <i :class="isEmptyProfile ? 'bi bi-person-exclamation' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>{{ isEmptyProfile ? 'Employee profile not linked' : 'Unable to load employee profile' }}</h2>
        <p>{{ errorMessage }}</p>
        <button
          class="btn employee-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadProfile"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
      </div>
    </section>

    <template v-else-if="profile">
      <section class="card employee-profile-hero">
        <div class="employee-profile-hero-content">
          <div
            class="employee-avatar"
            role="img"
            :aria-label="`${displayValue(profile.name)} profile photo`"
          >
            <img
              v-if="profile.photo && !photoUnavailable"
              :src="profile.photo"
              :alt="`${displayValue(profile.name)} profile photo`"
              @error="photoUnavailable = true"
            >
            <span v-else>{{ initials }}</span>
          </div>

          <div class="employee-identity">
            <p class="employee-eyebrow">My employee profile</p>
            <h2>{{ displayValue(profile.name) }}</h2>
            <span class="employee-code">
              <i class="bi bi-person-badge me-2" aria-hidden="true"></i>
              {{ displayValue(profile.employee_code) }}
            </span>
          </div>

          <div class="employee-employment-status">
            <span>Employment status</span>
            <strong>{{ formatEmploymentStatus(profile.employment_status) }}</strong>
          </div>
        </div>
      </section>

      <div class="row g-4">
        <div class="col-12 col-xl-6">
          <section class="card employee-info-card h-100">
            <div class="card-header employee-section-header">
              <div class="employee-section-icon" aria-hidden="true">
                <i class="bi bi-person-lines-fill"></i>
              </div>
              <h2 class="card-title">Personal Information</h2>
            </div>

            <dl class="employee-details-grid">
              <div class="employee-detail">
                <dt>Gender</dt>
                <dd>{{ formatGender(profile.gender) }}</dd>
              </div>
              <div class="employee-detail">
                <dt>Date of birth</dt>
                <dd>{{ formatDate(profile.date_of_birth) }}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div class="col-12 col-xl-6">
          <section class="card employee-info-card h-100">
            <div class="card-header employee-section-header">
              <div class="employee-section-icon" aria-hidden="true">
                <i class="bi bi-telephone-fill"></i>
              </div>
              <h2 class="card-title">Contact Information</h2>
            </div>

            <dl class="employee-details-grid">
              <div class="employee-detail">
                <dt>Phone</dt>
                <dd>{{ displayValue(profile.phone) }}</dd>
              </div>
              <div class="employee-detail">
                <dt>Email</dt>
                <dd>{{ displayValue(profile.email) }}</dd>
              </div>
              <div class="employee-detail employee-detail-wide">
                <dt>Address</dt>
                <dd>{{ displayValue(profile.address) }}</dd>
              </div>
              <div class="employee-detail employee-detail-wide">
                <dt>Present address</dt>
                <dd>{{ displayValue(profile.present_address) }}</dd>
              </div>
              <div class="employee-detail employee-detail-wide">
                <dt>Permanent address</dt>
                <dd>{{ displayValue(profile.permanent_address) }}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div class="col-12">
          <section class="card employee-info-card">
            <div class="card-header employee-section-header">
              <div class="employee-section-icon" aria-hidden="true">
                <i class="bi bi-building"></i>
              </div>
              <h2 class="card-title">Employment Information</h2>
              <span :class="['badge-table', statusBadgeClass(profile.employment_status)]">
                {{ formatEmploymentStatus(profile.employment_status) }}
              </span>
            </div>

            <dl class="employee-details-grid employee-employment-grid">
              <div class="employee-detail">
                <dt>Employee code</dt>
                <dd>{{ displayValue(profile.employee_code) }}</dd>
              </div>
              <div class="employee-detail">
                <dt>Department</dt>
                <dd>{{ displayValue(profile.department) }}</dd>
              </div>
              <div class="employee-detail">
                <dt>Designation</dt>
                <dd>{{ displayValue(profile.designation) }}</dd>
              </div>
              <div class="employee-detail">
                <dt>Joining date</dt>
                <dd>{{ formatDate(profile.joining_date) }}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { fetchMyProfile } from '../../services/profileService'

const profile = ref(null)
const isLoading = ref(true)
const errorMessage = ref('')
const isEmptyProfile = ref(false)
const photoUnavailable = ref(false)

const initials = computed(() => {
  const name = profile.value?.name?.trim()

  if (!name) {
    return 'E'
  }

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
})

function displayValue(value) {
  if (value === null || value === undefined) {
    return 'Not provided'
  }

  if (typeof value === 'string' && value.trim() === '') {
    return 'Not provided'
  }

  return value
}

function formatGender(value) {
  if (value === 1 || value === '1') {
    return 'Male'
  }

  if (value === 2 || value === '2') {
    return 'Female'
  }

  return displayValue(value)
}

function formatEmploymentStatus(value) {
  const normalized = String(value ?? '').trim().toLowerCase()
  const statuses = {
    1: 'Active',
    2: 'Inactive',
    3: 'Resigned'
  }

  return statuses[normalized] || displayValue(value)
}

function statusBadgeClass(value) {
  const normalized = String(value ?? '').trim().toLowerCase()

  if (normalized === '1' || normalized === 'active') {
    return 'success'
  }

  if (normalized === '2' || normalized === 'inactive') {
    return 'pending'
  }

  if (normalized === '3' || normalized === 'resigned') {
    return 'failed'
  }

  return 'pending'
}

function formatDate(value) {
  if (!value) {
    return 'Not provided'
  }

  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) {
    return displayValue(value)
  }

  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

function errorMessageFor(error) {
  const status = error.response?.status
  const message = error.response?.data?.message

  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (status === 403) {
    return 'You do not have permission to access this employee profile.'
  }

  if (status === 404) {
    isEmptyProfile.value = true
    return message || 'No employee profile is linked to this account.'
  }

  if (status === 419) {
    return 'Your session or CSRF token has expired. Refresh the page and try again.'
  }

  if (status >= 500) {
    return 'The server could not load your employee profile. Please try again later.'
  }

  if (!error.response) {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  return message || 'The employee profile could not be loaded. Please try again.'
}

async function loadProfile() {
  isLoading.value = true
  errorMessage.value = ''
  isEmptyProfile.value = false
  photoUnavailable.value = false

  try {
    const result = await fetchMyProfile()

    if (!result || typeof result !== 'object' || Array.isArray(result)) {
      profile.value = null
      isEmptyProfile.value = true
      errorMessage.value = 'No employee profile is linked to this account.'
      return
    }

    profile.value = result
  } catch (error) {
    profile.value = null
    errorMessage.value = errorMessageFor(error)
  } finally {
    isLoading.value = false
  }
}

onMounted(loadProfile)
</script>

<style scoped>
.employee-page {
  padding-bottom: 2rem;
}

.employee-breadcrumb {
  align-items: center;
  color: var(--text-muted-green);
  display: flex;
  font-size: 0.85rem;
  gap: 0.65rem;
  margin: -1rem 0 1.25rem;
}

.employee-breadcrumb a {
  color: var(--brand-forest-medium);
  text-decoration: none;
}

.employee-profile-hero {
  background:
    radial-gradient(circle at 90% 10%, var(--brand-lime-translucent), transparent 28%),
    linear-gradient(120deg, #fff, #f7faf8);
}

.employee-profile-hero-content {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.employee-avatar {
  align-items: center;
  background: var(--brand-lime-translucent);
  border: 4px solid #fff;
  border-radius: 50%;
  box-shadow: var(--shadow-md);
  color: var(--brand-forest-medium);
  display: flex;
  flex: 0 0 108px;
  font-size: 2rem;
  font-weight: 800;
  height: 108px;
  justify-content: center;
  overflow: hidden;
  width: 108px;
}

.employee-avatar img {
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.employee-identity {
  flex: 1 1 260px;
  min-width: 0;
}

.employee-eyebrow {
  color: var(--text-muted-green);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  margin-bottom: 0.35rem;
  text-transform: uppercase;
}

.employee-identity h2 {
  font-size: clamp(1.35rem, 3vw, 1.8rem);
  margin-bottom: 0.8rem;
  overflow-wrap: anywhere;
}

.employee-code {
  background: var(--brand-lime-translucent);
  border-radius: 50rem;
  color: var(--brand-forest-medium);
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 800;
  padding: 0.45rem 0.8rem;
}

.employee-employment-status {
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  display: grid;
  gap: 0.35rem;
  margin-left: auto;
  min-width: 170px;
  padding: 0.85rem 1rem;
}

.employee-employment-status span,
.employee-detail dt {
  color: var(--text-muted-green);
  font-size: 0.75rem;
  font-weight: 700;
}

.employee-employment-status strong,
.employee-detail dd {
  color: var(--text-main);
  font-size: 0.9rem;
  font-weight: 700;
  margin: 0;
  overflow-wrap: anywhere;
}

.employee-section-header {
  justify-content: flex-start;
  gap: 0.85rem;
}

.employee-section-icon {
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

.employee-section-icon i {
  font-size: 1.1rem;
}

.employee-details-grid {
  display: grid;
  gap: 1rem 1.5rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
}

.employee-detail {
  border-bottom: 1px solid var(--border-light);
  min-width: 0;
  padding-bottom: 0.8rem;
}

.employee-detail dt {
  margin-bottom: 0.3rem;
}

.employee-detail-wide {
  grid-column: 1 / -1;
}

.employee-state-card {
  min-height: 300px;
}

.employee-state {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: auto;
  max-width: 460px;
  min-height: 250px;
  text-align: center;
}

.employee-state h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.employee-state p {
  color: var(--text-muted-green);
  margin-bottom: 1.25rem;
}

.employee-state-icon {
  align-items: center;
  background: var(--brand-lime-translucent);
  border-radius: 50%;
  color: var(--brand-forest-medium);
  display: flex;
  font-size: 1.5rem;
  height: 58px;
  justify-content: center;
  width: 58px;
}

.employee-primary-button {
  background: var(--brand-forest-medium);
  border: 1px solid var(--brand-forest-medium);
  border-radius: var(--radius-md);
  color: #fff;
  font-weight: 700;
  padding: 0.7rem 1rem;
}

.employee-primary-button:hover {
  background: var(--brand-forest-dark);
  border-color: var(--brand-forest-dark);
  color: #fff;
}

@media (max-width: 767.98px) {
  .employee-employment-status {
    margin-left: 0;
    width: 100%;
  }

  .employee-details-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .employee-detail-wide {
    grid-column: auto;
  }
}
</style>
