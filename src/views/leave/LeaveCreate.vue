<template>
  <section class="container-fluid pt-3 leave-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Apply Leave</h1>
        <p class="page-subtitle">Submit a leave request for your employee account.</p>
      </div>
    </div>

    <nav class="leave-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <router-link :to="{ name: 'leave-list' }">Leave</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Apply Leave</span>
    </nav>

    <section v-if="optionsLoading && !leaveOptions" class="card leave-state-card" role="status">
      <div class="leave-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading leave options</h2>
        <p>Please wait while supported leave types are retrieved.</p>
      </div>
    </section>

    <section v-else-if="optionsError" class="card leave-state-card" role="alert">
      <div class="leave-state">
        <div class="leave-state-icon" aria-hidden="true">
          <i class="bi bi-exclamation-circle"></i>
        </div>
        <h2>Unable to load leave options</h2>
        <p>{{ optionsError }}</p>
        <button class="btn leave-primary-button" type="button" @click="loadOptions">
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
      </div>
    </section>

    <form v-else class="card leave-form-card" novalidate @submit.prevent="submitForm">
      <div v-if="formError" class="alert alert-danger" role="alert">
        {{ formError }}
      </div>

      <div class="row g-4">
        <div class="col-12 col-lg-6">
          <label class="form-label-custom" for="leave-type">
            Leave type <span class="text-danger">*</span>
          </label>
          <select
            id="leave-type"
            v-model="form.leave_type"
            class="form-select-custom"
            :class="{ 'is-invalid-custom': fieldError('leave_type') }"
            required
            :disabled="isSaving"
          >
            <option value="">Select a leave type</option>
            <option
              v-for="type in leaveOptions?.leave_types || []"
              :key="type.value"
              :value="String(type.value)"
            >
              {{ type.label }}
            </option>
          </select>
          <small v-if="fieldError('leave_type')" class="text-danger">
            {{ fieldError('leave_type') }}
          </small>
        </div>

        <div class="col-12 col-lg-6">
          <label class="form-label-custom" for="leave-start-date">
            Start date <span class="text-danger">*</span>
          </label>
          <input
            id="leave-start-date"
            v-model="form.start_date"
            class="form-control-custom"
            :class="{ 'is-invalid-custom': fieldError('start_date') }"
            type="date"
            required
            :disabled="isSaving"
          >
          <small v-if="fieldError('start_date')" class="text-danger">
            {{ fieldError('start_date') }}
          </small>
        </div>

        <div class="col-12 col-lg-6">
          <label class="form-label-custom" for="leave-end-date">
            End date <span class="text-danger">*</span>
          </label>
          <input
            id="leave-end-date"
            v-model="form.end_date"
            class="form-control-custom"
            :class="{ 'is-invalid-custom': fieldError('end_date') }"
            type="date"
            :min="form.start_date || undefined"
            required
            :disabled="isSaving"
          >
          <small v-if="fieldError('end_date')" class="text-danger">
            {{ fieldError('end_date') }}
          </small>
        </div>

        <div class="col-12 col-lg-6">
          <span class="form-label-custom">Total days</span>
          <div class="leave-readonly-value">
            {{ totalDays === null ? 'Choose a valid date range' : `${displayLeaveDays(totalDays)} days` }}
          </div>
          <small class="text-muted">
            The backend calculates and saves the final total.
          </small>
        </div>

        <div v-if="selectedLeaveType" class="col-12">
          <div class="leave-limit-panel">
            <div>
              <span class="leave-limit-label">Default yearly limit</span>
              <strong>{{ displayLeaveDays(selectedLeaveType.default_limit_days) }} days</strong>
            </div>
            <div>
              <span class="leave-limit-label">Last recorded remaining days</span>
              <strong>
                {{
                  selectedLeaveType.last_recorded_remaining_days === null
                    ? 'Not recorded'
                    : `${displayLeaveDays(selectedLeaveType.last_recorded_remaining_days)} days`
                }}
              </strong>
            </div>
            <small>
              Remaining days are shown only when recorded on an approved request by the existing backend.
            </small>
          </div>
        </div>

        <div class="col-12">
          <label class="form-label-custom" for="leave-reason">Reason</label>
          <textarea
            id="leave-reason"
            v-model.trim="form.reason"
            class="form-control-custom"
            :class="{ 'is-invalid-custom': fieldError('reason') }"
            rows="4"
            maxlength="255"
            :disabled="isSaving"
          ></textarea>
          <small v-if="fieldError('reason')" class="text-danger">
            {{ fieldError('reason') }}
          </small>
        </div>
      </div>

      <div class="leave-form-actions">
        <router-link
          class="btn leave-secondary-button"
          :to="{ name: 'leave-list' }"
          :aria-disabled="isSaving"
        >
          Cancel
        </router-link>
        <button class="btn leave-primary-button" type="submit" :disabled="isSaving">
          <span v-if="isSaving" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          {{ isSaving ? 'Submitting…' : 'Submit Application' }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  applyForLeave,
  displayLeaveDays,
  getMyLeaveOptions,
  leaveErrorMessage
} from '../../services/leaveService'

const router = useRouter()
const form = reactive({
  leave_type: '',
  start_date: localDate(),
  end_date: '',
  reason: ''
})
const leaveOptions = ref(null)
const optionsLoading = ref(false)
const optionsError = ref('')
const errors = ref({})
const formError = ref('')
const isSaving = ref(false)
let optionsRequestId = 0

const selectedLeaveType = computed(() => (
  leaveOptions.value?.leave_types?.find(
    (type) => Number(type.value) === Number(form.leave_type)
  ) || null
))

const totalDays = computed(() => {
  if (!form.start_date || !form.end_date) {
    return null
  }

  const start = Date.parse(`${form.start_date}T00:00:00Z`)
  const end = Date.parse(`${form.end_date}T00:00:00Z`)

  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return null
  }

  return Math.floor((end - start) / 86400000) + 1
})

function localDate() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}

function fieldError(field) {
  return errors.value[field]?.[0] || ''
}

async function loadOptions(year = form.start_date?.slice(0, 4)) {
  const requestId = ++optionsRequestId
  optionsLoading.value = true
  optionsError.value = ''

  try {
    leaveOptions.value = await getMyLeaveOptions({ year })
  } catch (error) {
    if (requestId === optionsRequestId) {
      optionsError.value = leaveErrorMessage(error, 'Leave options could not be loaded.')
    }
  } finally {
    if (requestId === optionsRequestId) {
      optionsLoading.value = false
    }
  }
}

watch(
  () => form.start_date?.slice(0, 4),
  (year) => {
    if (year) {
      loadOptions(year)
    }
  }
)

async function submitForm() {
  errors.value = {}
  formError.value = ''

  if (!form.leave_type || !form.start_date || !form.end_date) {
    errors.value = {
      leave_type: form.leave_type ? [] : ['Select a leave type.'],
      start_date: form.start_date ? [] : ['Choose a start date.'],
      end_date: form.end_date ? [] : ['Choose an end date.']
    }
    formError.value = 'Complete all required fields.'
    return
  }

  isSaving.value = true

  try {
    await applyForLeave({
      leave_type: Number(form.leave_type),
      start_date: form.start_date,
      end_date: form.end_date,
      reason: form.reason || null
    })

    await router.replace({ name: 'leave-list', query: { applied: '1' } })
  } catch (error) {
    if (error.response?.status === 422) {
      errors.value = error.response.data?.errors || {}
    }
    formError.value = leaveErrorMessage(error, 'Your leave application could not be submitted.')
  } finally {
    isSaving.value = false
  }
}

onMounted(() => {
  if (!leaveOptions.value && !optionsLoading.value) {
    loadOptions()
  }
})
</script>

<style scoped>
.leave-page {
  padding-bottom: 2rem;
}

.leave-primary-button,
.leave-secondary-button {
  border-radius: var(--radius-md);
  font-weight: 700;
  padding: 0.65rem 1rem;
}

.leave-primary-button {
  background: var(--brand-forest-medium);
  border: 1px solid var(--brand-forest-medium);
  color: #fff;
}

.leave-primary-button:hover {
  background: var(--brand-forest-dark);
  border-color: var(--brand-forest-dark);
  color: #fff;
}

.leave-secondary-button {
  background: var(--card-background);
  border: 1px solid var(--border-light);
  color: var(--brand-forest-medium);
}

.leave-breadcrumb {
  align-items: center;
  color: var(--text-muted-green);
  display: flex;
  font-size: 0.85rem;
  gap: 0.65rem;
  margin: -1rem 0 1.25rem;
}

.leave-breadcrumb a {
  color: var(--brand-forest-medium);
  text-decoration: none;
}

.leave-form-card {
  max-width: 1000px;
}

.leave-readonly-value {
  background: var(--brand-lime-translucent);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  color: var(--text-main);
  font-weight: 700;
  min-height: 44px;
  padding: 0.7rem 0.85rem;
}

.leave-limit-panel {
  background: var(--brand-lime-translucent);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  padding: 1rem;
}

.leave-limit-panel > div {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.leave-limit-label {
  color: var(--text-muted-green);
  font-size: 0.78rem;
  font-weight: 700;
}

.leave-limit-panel strong {
  color: var(--brand-forest-dark);
}

.leave-limit-panel small {
  color: var(--text-muted-green);
  flex-basis: 100%;
}

.leave-form-actions {
  border-top: 1px solid var(--border-light);
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  justify-content: flex-end;
  margin-top: 1.75rem;
  padding-top: 1.25rem;
}

.leave-state-card {
  min-height: 300px;
}

.leave-state {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: auto;
  max-width: 460px;
  min-height: 250px;
  text-align: center;
}

.leave-state h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.leave-state p {
  color: var(--text-muted-green);
  margin-bottom: 1.25rem;
}

.leave-state-icon {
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
</style>
