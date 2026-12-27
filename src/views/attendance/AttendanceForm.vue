<template>
  <section class="container-fluid pt-3 attendance-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ isEditing ? 'Edit Attendance' : 'Add Attendance' }}</h1>
        <p class="page-subtitle">
          {{ isEditing ? 'Update the selected attendance record.' : 'Record attendance for an employee.' }}
        </p>
      </div>
    </div>

    <nav class="attendance-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <router-link :to="{ name: 'attendance-list' }">Attendance</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">{{ isEditing ? 'Edit' : 'Add' }}</span>
    </nav>

    <section v-if="isLoading" class="card attendance-state-card" role="status" aria-live="polite">
      <div class="attendance-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading attendance form</h2>
        <p>Please wait while required information is retrieved.</p>
      </div>
    </section>

    <section v-else-if="pageError" class="card attendance-state-card" role="alert">
      <div class="attendance-state">
        <div class="attendance-state-icon" aria-hidden="true">
          <i :class="isNotFound ? 'bi bi-calendar-x' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>
          {{
            isInvalidId
              ? 'Invalid attendance ID'
              : isNotFound
                ? 'Attendance record not found'
                : isForbidden
                  ? 'Attendance access restricted'
                  : 'Unable to open attendance form'
          }}
        </h2>
        <p>{{ pageError }}</p>
        <button
          v-if="!isInvalidId"
          class="btn attendance-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadForm"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
        <router-link class="btn attendance-secondary-button" :to="{ name: 'attendance-list' }">
          Back to Attendance
        </router-link>
      </div>
    </section>

    <section v-else-if="employeePermissionMissing" class="card attendance-state-card" role="alert">
      <div class="attendance-state">
        <div class="attendance-state-icon" aria-hidden="true">
          <i class="bi bi-people"></i>
        </div>
        <h2>Employee selection is unavailable</h2>
        <p>Your account needs permission to search employees before attendance can be saved.</p>
        <router-link class="btn attendance-secondary-button" :to="{ name: 'attendance-list' }">
          Cancel
        </router-link>
      </div>
    </section>

    <form v-else class="card attendance-form-card" novalidate @submit.prevent="submitForm">
      <div v-if="formError" class="alert alert-danger" role="alert">
        {{ formError }}
      </div>

      <div class="row g-4">
        <div class="col-12 col-lg-6">
          <label class="form-label-custom" for="attendance-employee">
            Employee <span class="text-danger">*</span>
          </label>
          <select
            id="attendance-employee"
            v-model="form.employee_id"
            class="form-select-custom"
            :class="{ 'is-invalid-custom': fieldError('employee_id') }"
            required
            :disabled="isSaving"
          >
            <option value="">Select an employee</option>
            <option
              v-for="employee in employeeOptions"
              :key="employee.id"
              :value="String(employee.id)"
            >
              {{ employee.employee_code }} — {{ employee.name }}
            </option>
          </select>
          <small v-if="fieldError('employee_id')" class="text-danger">{{ fieldError('employee_id') }}</small>
          <button
            v-if="employeeHasMore"
            class="attendance-load-more"
            type="button"
            :disabled="employeeOptionsLoading || isSaving"
            @click="loadEmployeeOptions(employeePage + 1, true)"
          >
            {{ employeeOptionsLoading ? 'Loading…' : 'Load more employees' }}
          </button>
          <small v-if="employeeError" class="d-block text-danger">{{ employeeError }}</small>
        </div>

        <div class="col-12 col-lg-6">
          <label class="form-label-custom" for="attendance-date">
            Attendance date <span class="text-danger">*</span>
          </label>
          <input
            id="attendance-date"
            v-model="form.attendance_date"
            class="form-control-custom"
            :class="{ 'is-invalid-custom': fieldError('attendance_date') }"
            type="date"
            required
            :disabled="isSaving"
          >
          <small v-if="fieldError('attendance_date')" class="text-danger">
            {{ fieldError('attendance_date') }}
          </small>
        </div>

        <div class="col-12 col-lg-6">
          <label class="form-label-custom" for="attendance-status">
            Attendance status <span class="text-danger">*</span>
          </label>
          <select
            id="attendance-status"
            v-model="form.status"
            class="form-select-custom"
            :class="{ 'is-invalid-custom': fieldError('status') }"
            required
            :disabled="isSaving"
          >
            <option value="">Select a status</option>
            <option v-for="status in attendanceStatuses" :key="status.value" :value="String(status.value)">
              {{ status.label }}
            </option>
          </select>
          <small v-if="fieldError('status')" class="text-danger">{{ fieldError('status') }}</small>
        </div>

        <div class="col-12 col-lg-6">
          <label class="form-label-custom" for="attendance-check-in">Check-in time</label>
          <input
            id="attendance-check-in"
            v-model="form.check_in"
            class="form-control-custom"
            :class="{ 'is-invalid-custom': fieldError('check_in') }"
            type="time"
            :disabled="isSaving"
          >
          <small v-if="fieldError('check_in')" class="text-danger">{{ fieldError('check_in') }}</small>
        </div>

        <div class="col-12 col-lg-6">
          <label class="form-label-custom" for="attendance-check-out">Check-out time</label>
          <input
            id="attendance-check-out"
            v-model="form.check_out"
            class="form-control-custom"
            :class="{ 'is-invalid-custom': fieldError('check_out') }"
            type="time"
            :disabled="isSaving"
          >
          <small v-if="fieldError('check_out')" class="text-danger">{{ fieldError('check_out') }}</small>
        </div>

        <div class="col-12">
          <label class="form-label-custom" for="attendance-remarks">Remarks</label>
          <textarea
            id="attendance-remarks"
            v-model.trim="form.remarks"
            class="form-control-custom"
            :class="{ 'is-invalid-custom': fieldError('remarks') }"
            rows="3"
            maxlength="255"
            :disabled="isSaving"
          ></textarea>
          <small v-if="fieldError('remarks')" class="text-danger">{{ fieldError('remarks') }}</small>
        </div>
      </div>

      <div class="attendance-form-actions">
        <router-link
          class="btn attendance-secondary-button"
          :to="{ name: 'attendance-list' }"
          :aria-disabled="isSaving"
        >
          Cancel
        </router-link>
        <button class="btn attendance-primary-button" type="submit" :disabled="isSaving">
          <span v-if="isSaving" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          {{ isSaving ? 'Saving…' : 'Save Attendance' }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  attendanceErrorMessage,
  attendanceStatuses,
  createAttendance,
  getAttendanceById,
  getAttendanceCapabilities,
  getEmployeeList,
  updateAttendance
} from '../../services/attendanceService'

const route = useRoute()
const router = useRouter()
const isEditing = computed(() => route.name === 'attendance-edit')
const form = reactive({
  employee_id: '',
  attendance_date: localDate(),
  check_in: '',
  check_out: '',
  status: '',
  remarks: ''
})
const employeeOptions = ref([])
const employeePage = ref(1)
const employeeHasMore = ref(false)
const employeeOptionsLoading = ref(false)
const employeeError = ref('')
const errors = ref({})
const isLoading = ref(true)
const isSaving = ref(false)
const pageError = ref('')
const formError = ref('')
const isForbidden = ref(false)
const isNotFound = ref(false)
const isInvalidId = ref(false)
const employeePermissionMissing = ref(false)

function localDate() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}

function fieldError(field) {
  return errors.value[field]?.[0] || ''
}

async function loadEmployeeOptions(page = 1, append = false) {
  employeeOptionsLoading.value = true
  employeeError.value = ''

  try {
    const response = await getEmployeeList({ page, per_page: 100 })
    employeeOptions.value = append
      ? [...employeeOptions.value, ...(response?.data || [])]
      : response?.data || []
    employeePage.value = response?.meta?.current_page || page
    employeeHasMore.value = employeePage.value < (response?.meta?.last_page || 1)
  } catch (error) {
    employeeError.value = attendanceErrorMessage(error, 'Employee options could not be loaded.')
  } finally {
    employeeOptionsLoading.value = false
  }
}

async function loadForm() {
  isLoading.value = true
  pageError.value = ''
  formError.value = ''
  isForbidden.value = false
  isNotFound.value = false
  isInvalidId.value = false
  employeePermissionMissing.value = false

  try {
    let attendanceId
    let attendance
    if (isEditing.value) {
      attendanceId = String(route.params.id || '')
      if (!/^[1-9]\d*$/.test(attendanceId)) {
        isInvalidId.value = true
        pageError.value = 'The attendance ID in this URL is invalid.'
        return
      }
    }

    const capabilities = await getAttendanceCapabilities()
    if (!capabilities?.[isEditing.value ? 'update' : 'create']) {
      isForbidden.value = true
      pageError.value = 'Your account does not have permission to save attendance records.'
      return
    }

    if (isEditing.value && !capabilities?.view) {
      isForbidden.value = true
      pageError.value = 'Your account does not have permission to view this attendance record.'
      return
    }

    if (!capabilities?.employeeList) {
      employeePermissionMissing.value = true
      return
    }

    if (isEditing.value) {
      attendance = await getAttendanceById(attendanceId)
      form.employee_id = String(attendance.employee_id)
      form.attendance_date = attendance.attendance_date
      form.check_in = attendance.check_in ? String(attendance.check_in).slice(0, 5) : ''
      form.check_out = attendance.check_out ? String(attendance.check_out).slice(0, 5) : ''
      form.status = String(attendance.status)
      form.remarks = attendance.remarks || ''
    }

    await loadEmployeeOptions()

    if (
      isEditing.value
      && form.employee_id
      && !employeeOptions.value.some((employee) => String(employee.id) === form.employee_id)
    ) {
      if (attendance.employee) {
        employeeOptions.value.unshift(attendance.employee)
      }
    }
  } catch (error) {
    isForbidden.value = error.response?.status === 403
    isNotFound.value = error.response?.status === 404
    pageError.value = attendanceErrorMessage(error, 'Attendance form could not be loaded.')
  } finally {
    isLoading.value = false
  }
}

async function submitForm() {
  errors.value = {}
  formError.value = ''

  if (!form.employee_id || !form.attendance_date || !form.status) {
    errors.value = {
      employee_id: form.employee_id ? [] : ['Select an employee.'],
      attendance_date: form.attendance_date ? [] : ['Choose an attendance date.'],
      status: form.status ? [] : ['Select an attendance status.']
    }
    formError.value = 'Complete all required fields.'
    return
  }

  isSaving.value = true

  const payload = {
    employee_id: Number(form.employee_id),
    attendance_date: form.attendance_date,
    check_in: form.check_in || null,
    check_out: form.check_out || null,
    status: Number(form.status),
    remarks: form.remarks || null
  }

  try {
    if (isEditing.value) {
      await updateAttendance(route.params.id, payload)
    } else {
      await createAttendance(payload)
    }

    await router.replace({ name: 'attendance-list', query: { saved: '1' } })
  } catch (error) {
    if (error.response?.status === 422) {
      errors.value = error.response.data?.errors || {}
    }
    formError.value = attendanceErrorMessage(error, 'Attendance could not be saved.')
  } finally {
    isSaving.value = false
  }
}

onMounted(loadForm)
</script>

<style scoped>
.attendance-page {
  padding-bottom: 2rem;
}

.attendance-primary-button,
.attendance-secondary-button {
  border-radius: var(--radius-md);
  font-weight: 700;
  padding: 0.65rem 1rem;
}

.attendance-primary-button {
  background: var(--brand-forest-medium);
  border: 1px solid var(--brand-forest-medium);
  color: #fff;
}

.attendance-primary-button:hover {
  background: var(--brand-forest-dark);
  border-color: var(--brand-forest-dark);
  color: #fff;
}

.attendance-secondary-button {
  background: var(--card-background);
  border: 1px solid var(--border-light);
  color: var(--brand-forest-medium);
}

.attendance-breadcrumb {
  align-items: center;
  color: var(--text-muted-green);
  display: flex;
  font-size: 0.85rem;
  gap: 0.65rem;
  margin: -1rem 0 1.25rem;
}

.attendance-breadcrumb a {
  color: var(--brand-forest-medium);
  text-decoration: none;
}

.attendance-form-card {
  max-width: 1000px;
}

.attendance-form-actions {
  border-top: 1px solid var(--border-light);
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  justify-content: flex-end;
  margin-top: 1.75rem;
  padding-top: 1.25rem;
}

.attendance-load-more {
  background: none;
  border: 0;
  color: var(--brand-forest-medium);
  font-size: 0.78rem;
  margin-top: 0.4rem;
  padding: 0;
}

.attendance-state-card {
  min-height: 300px;
}

.attendance-state {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: auto;
  max-width: 460px;
  min-height: 250px;
  text-align: center;
}

.attendance-state h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.attendance-state p {
  color: var(--text-muted-green);
  margin-bottom: 1.25rem;
}

.attendance-state-icon {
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
