<template>
  <section class="container-fluid pt-3 profile-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">My Profile</h1>
        <p class="page-subtitle">View your personal and employment information.</p>
      </div>

      <div v-if="profile" class="profile-page-actions">
        <router-link
          class="btn profile-primary-button"
          :to="{ name: 'my-profile-edit' }"
        >
          <i class="bi bi-pencil-square me-2" aria-hidden="true"></i>
          Edit Profile
        </router-link>
        <button
          class="btn profile-refresh-button"
          type="button"
          :disabled="isLoading"
          @click="loadProfile"
        >
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
      </div>
    </div>

    <div
      v-if="updateSuccessMessage"
      class="alert alert-success profile-update-notice"
      role="status"
    >
      <span>{{ updateSuccessMessage }}</span>
      <button
        class="btn-close"
        type="button"
        aria-label="Dismiss success message"
        @click="updateSuccessMessage = ''"
      ></button>
    </div>

    <section v-if="isLoading" class="card profile-state-card" role="status" aria-live="polite">
      <div class="profile-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading your profile</h2>
        <p>Please wait while we retrieve your employee information.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card profile-state-card" role="alert">
      <div class="profile-state">
        <div class="profile-state-icon" aria-hidden="true">
          <i :class="isEmptyProfile ? 'bi bi-person-exclamation' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>{{ isEmptyProfile ? 'Profile not available' : 'Unable to load your profile' }}</h2>
        <p>{{ errorMessage }}</p>
        <button
          class="btn profile-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadProfile"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Try again
        </button>
      </div>
    </section>

    <template v-else-if="profile">
      <section class="card profile-hero">
        <div class="profile-hero-content">
          <div
            class="profile-avatar"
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

          <div class="profile-identity">
            <p class="profile-eyebrow">Employee profile</p>
            <h2>{{ displayValue(profile.name) }}</h2>
            <p class="profile-role">
              {{ displayValue(profile.designation) }}
              <span aria-hidden="true">·</span>
              {{ displayValue(profile.department) }}
            </p>
            <span class="profile-code">
              <i class="bi bi-person-badge me-2" aria-hidden="true"></i>
              {{ displayValue(profile.employee_code) }}
            </span>
          </div>

          <div class="profile-employment-status">
            <span>Employment status</span>
            <strong>{{ formatEmploymentStatus(profile.employment_status) }}</strong>
          </div>
        </div>
      </section>

      <div class="row g-4">
        <div
          v-for="section in profileSections"
          :key="section.title"
          :class="section.fullWidth ? 'col-12' : 'col-12 col-xl-6'"
        >
          <section class="card profile-info-card h-100">
            <div class="card-header profile-section-header">
              <div class="profile-section-icon" aria-hidden="true">
                <i :class="section.icon"></i>
              </div>
              <h2 class="card-title">{{ section.title }}</h2>
            </div>

            <dl class="profile-details-grid">
              <div
                v-for="field in section.fields"
                :key="field.label"
                class="profile-detail"
                :class="{ 'profile-detail-wide': field.wide }"
              >
                <dt>{{ field.label }}</dt>
                <dd>{{ displayValue(field.value) }}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </template>
  </section>
</template>

<script>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchMyProfile } from '../../services/profileService'

export default {
  name: 'MyProfileView',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const profile = ref(null)
    const isLoading = ref(true)
    const errorMessage = ref('')
    const updateSuccessMessage = ref('')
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

    const profileSections = computed(() => {
      if (!profile.value) {
        return []
      }

      return [
        {
          title: 'Personal Information',
          icon: 'bi bi-person-lines-fill',
          fields: [
            { label: 'Full name', value: profile.value.name },
            { label: 'Father name', value: profile.value.father_name },
            { label: 'Mother name', value: profile.value.mother_name },
            { label: 'Date of birth', value: formatDate(profile.value.date_of_birth) },
            { label: 'Gender', value: formatGender(profile.value.gender) },
            { label: 'Marital status', value: profile.value.marital_status },
            { label: 'Blood group', value: profile.value.blood_group },
            { label: 'Masked NID number', value: null },
            { label: 'Masked TIN number', value: null }
          ]
        },
        {
          title: 'Contact Information',
          icon: 'bi bi-telephone-fill',
          fields: [
            { label: 'Phone', value: profile.value.phone },
            { label: 'Email', value: profile.value.email },
            { label: 'Existing address', value: profile.value.address, wide: true },
            { label: 'Present address', value: profile.value.present_address, wide: true },
            { label: 'Permanent address', value: profile.value.permanent_address, wide: true }
          ]
        },
        {
          title: 'Official Information',
          icon: 'bi bi-building',
          fullWidth: true,
          fields: [
            { label: 'Employee code', value: profile.value.employee_code },
            { label: 'Department', value: profile.value.department },
            { label: 'Designation', value: profile.value.designation },
            { label: 'Joining date', value: formatDate(profile.value.joining_date) },
            {
              label: 'Employment status',
              value: formatEmploymentStatus(profile.value.employment_status)
            }
          ]
        }
      ]
    })

    const displayValue = (value) => {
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
      if (value === null || value === undefined) {
        return 'Not provided'
      }

      const normalized = String(value).trim().toLowerCase()

      if (!normalized) {
        return 'Not provided'
      }

      const knownStatuses = new Map([
        ['1', 'Active'],
        ['2', 'Inactive'],
        ['active', 'Active'],
        ['inactive', 'Inactive'],
        ['on_leave', 'On Leave'],
        ['terminated', 'Terminated']
      ])

      if (knownStatuses.has(normalized)) {
        return knownStatuses.get(normalized)
      }

      return normalized
        .split(/[_\s]+/)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
    }

    function formatDate(value) {
      if (value === null || value === undefined || value === '') {
        return displayValue(value)
      }

      const date = new Date(value)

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

    async function loadProfile() {
      isLoading.value = true
      errorMessage.value = ''
      isEmptyProfile.value = false
      photoUnavailable.value = false

      try {
        const result = await fetchMyProfile()

        if (!result || typeof result !== 'object' || Array.isArray(result)) {
          throw new Error('The profile response was invalid.')
        }

        profile.value = result
      } catch (error) {
        profile.value = null

        if (error.response?.status === 404) {
          isEmptyProfile.value = true
          errorMessage.value = error.response.data?.message
            || 'No employee profile is linked to this account.'
        } else if (error.response?.status === 401) {
          errorMessage.value = 'Your session has expired. Please sign in again.'
        } else if (error.response) {
          errorMessage.value = error.response.data?.message
            || 'The profile could not be loaded. Please try again.'
        } else {
          errorMessage.value = 'Unable to reach the server. Check your connection and try again.'
        }
      } finally {
        isLoading.value = false
      }
    }

    onMounted(() => {
      if (route.query.updated === '1') {
        updateSuccessMessage.value = 'Your profile was updated successfully.'
        router.replace({ name: 'my-profile' })
      }

      loadProfile()
    })

    return {
      displayValue,
      errorMessage,
      formatEmploymentStatus,
      initials,
      isEmptyProfile,
      isLoading,
      loadProfile,
      photoUnavailable,
      profile,
      profileSections,
      updateSuccessMessage
    }
  }
}
</script>

<style scoped>
.profile-page {
  padding-bottom: 2rem;
}

.profile-page-actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.profile-update-notice {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.profile-refresh-button,
.profile-primary-button {
  border-radius: var(--radius-md);
  font-weight: 700;
  padding: 0.7rem 1rem;
}

.profile-refresh-button {
  background: var(--card-background);
  border: 1px solid var(--border-light);
  color: var(--brand-forest-medium);
}

.profile-refresh-button:hover {
  background: var(--brand-lime-translucent);
  border-color: var(--brand-lime);
  color: var(--brand-forest-dark);
}

.profile-primary-button {
  background: var(--brand-forest-medium);
  border: 1px solid var(--brand-forest-medium);
  color: #fff;
}

.profile-primary-button:hover {
  background: var(--brand-forest-dark);
  border-color: var(--brand-forest-dark);
  color: #fff;
}

.profile-hero {
  background:
    radial-gradient(circle at 90% 10%, var(--brand-lime-translucent), transparent 28%),
    linear-gradient(120deg, #fff, #f7faf8);
}

.profile-hero-content {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.profile-avatar {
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

.profile-avatar img {
  height: 100%;
  object-fit: cover;
  width: 100%;
}

.profile-identity {
  flex: 1 1 260px;
  min-width: 0;
}

.profile-eyebrow {
  color: var(--text-muted-green);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  margin-bottom: 0.35rem;
  text-transform: uppercase;
}

.profile-identity h2 {
  font-size: clamp(1.35rem, 3vw, 1.8rem);
  margin-bottom: 0.35rem;
  overflow-wrap: anywhere;
}

.profile-role {
  color: var(--text-muted-green);
  margin-bottom: 0.8rem;
}

.profile-code {
  background: var(--brand-lime-translucent);
  border-radius: 50rem;
  color: var(--brand-forest-medium);
  display: inline-block;
  font-size: 0.8rem;
  font-weight: 800;
  padding: 0.45rem 0.8rem;
}

.profile-employment-status {
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  display: grid;
  gap: 0.35rem;
  margin-left: auto;
  min-width: 170px;
  padding: 0.85rem 1rem;
}

.profile-employment-status span,
.profile-detail dt {
  color: var(--text-muted-green);
  font-size: 0.75rem;
  font-weight: 700;
}

.profile-employment-status strong,
.profile-detail dd {
  color: var(--text-main);
  font-size: 0.9rem;
  font-weight: 700;
  margin: 0;
  overflow-wrap: anywhere;
}

.profile-section-header {
  justify-content: flex-start;
  gap: 0.85rem;
}

.profile-section-icon {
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

.profile-section-icon i {
  font-size: 1.1rem;
}

.profile-details-grid {
  display: grid;
  gap: 1rem 1.5rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
}

.profile-detail {
  border-bottom: 1px solid var(--border-light);
  min-width: 0;
  padding-bottom: 0.8rem;
}

.profile-detail:last-child,
.profile-detail:nth-last-child(2):nth-child(odd) {
  border-bottom: 0;
}

.profile-detail dt {
  margin-bottom: 0.3rem;
}

.profile-detail-wide {
  grid-column: 1 / -1;
}

.profile-state-card {
  min-height: 300px;
}

.profile-state {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: auto;
  max-width: 460px;
  min-height: 250px;
  text-align: center;
}

.profile-state h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.profile-state p {
  color: var(--text-muted-green);
  margin-bottom: 1.25rem;
}

.profile-state-icon {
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

@media (max-width: 767.98px) {
  .profile-page-actions {
    width: 100%;
  }

  .profile-employment-status {
    margin-left: 0;
    width: 100%;
  }

  .profile-details-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .profile-detail-wide {
    grid-column: auto;
  }

  .profile-detail:nth-last-child(2):nth-child(odd) {
    border-bottom: 1px solid var(--border-light);
  }

  .profile-detail:last-child {
    border-bottom: 0;
  }
}
</style>
