<template>
  <section class="container-fluid pt-3 attendance-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Attendance Management</h1>
        <p class="page-subtitle">Review your attendance records.</p>
      </div>
      <router-link
        v-if="capabilities?.create"
        class="btn attendance-primary-button"
        :to="{ name: 'attendance-create' }"
      >
        <i class="bi bi-plus-lg me-2" aria-hidden="true"></i>
        Add Attendance
      </router-link>
    </div>

    <nav class="attendance-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Attendance</span>
    </nav>

    <div v-if="successMessage" class="alert alert-success" role="status">
      {{ successMessage }}
    </div>

    <section v-if="isLoading" class="card attendance-state-card" role="status" aria-live="polite">
      <div class="attendance-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading attendance</h2>
        <p>Please wait while attendance records are retrieved.</p>
      </div>
    </section>

    <section v-else-if="forbidden" class="card attendance-state-card" role="alert">
      <div class="attendance-state">
        <div class="attendance-state-icon" aria-hidden="true">
          <i class="bi bi-shield-lock"></i>
        </div>
        <h2>Attendance access restricted</h2>
        <p>{{ errorMessage }}</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card attendance-state-card" role="alert">
      <div class="attendance-state">
        <div class="attendance-state-icon" aria-hidden="true">
          <i class="bi bi-exclamation-circle"></i>
        </div>
        <h2>Unable to load attendance</h2>
        <p>{{ errorMessage }}</p>
        <button
          class="btn attendance-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadAttendance"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
      </div>
    </section>

    <section v-else class="card attendance-list-card">
      <form class="attendance-filters" @submit.prevent="applyFilters">
        <div class="attendance-filter-field">
          <label class="form-label-custom" for="attendance-date-filter">Date</label>
          <input
            id="attendance-date-filter"
            v-model="filters.date"
            class="form-control-custom"
            type="date"
          >
        </div>

        <div class="attendance-filter-field">
          <label class="form-label-custom" for="attendance-status-filter">Status</label>
          <select
            id="attendance-status-filter"
            v-model="filters.status"
            class="form-select-custom"
          >
            <option value="">All statuses</option>
            <option v-for="status in attendanceStatuses" :key="status.value" :value="String(status.value)">
              {{ status.label }}
            </option>
          </select>
        </div>

        <div class="attendance-filter-actions">
          <button class="btn attendance-primary-button" type="submit" :disabled="isLoading">
            <i class="bi bi-search me-2" aria-hidden="true"></i>
            Apply
          </button>
          <button
            class="btn attendance-secondary-button"
            type="button"
            :disabled="isLoading"
            @click="clearFilters"
          >
            Clear
          </button>
        </div>
      </form>

      <div class="attendance-table-scroll">
        <table class="table-custom attendance-table">
          <thead>
            <tr>
              <th scope="col">SL.</th>
              <th scope="col">Employee</th>
              <th scope="col">Attendance Date</th>
              <th scope="col">Check-in</th>
              <th scope="col">Check-out</th>
              <th scope="col">Status</th>
              <th scope="col">Remarks</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(attendance, index) in attendances" :key="attendance.id">
              <td class="table-order-id">
                {{ (pagination.currentPage - 1) * pagination.perPage + index + 1 }}
              </td>
              <td>
                <div class="attendance-employee-name">
                  {{ attendance.employee?.name || 'Employee unavailable' }}
                </div>
                <div class="table-user-sub">{{ attendance.employee?.employee_code || '—' }}</div>
              </td>
              <td>{{ displayAttendanceDate(attendance.attendance_date) }}</td>
              <td>{{ displayAttendanceTime(attendance.check_in) }}</td>
              <td>{{ displayAttendanceTime(attendance.check_out) }}</td>
              <td>
                <span :class="['badge-table', attendanceStatus(attendance.status).badgeClass]">
                  {{ attendanceStatus(attendance.status).label }}
                </span>
              </td>
              <td class="attendance-remarks">{{ attendance.remarks || '—' }}</td>
              <td>
                <div class="attendance-row-actions">
                  <router-link
                    class="btn attendance-icon-button"
                    :to="{ name: 'attendance-details', params: { id: attendance.id } }"
                    :aria-label="`View attendance for ${attendance.employee?.name || 'employee'}`"
                    title="View attendance"
                  >
                    <i class="bi bi-eye" aria-hidden="true"></i>
                  </router-link>
                </div>
              </td>
            </tr>
            <tr v-if="attendances.length === 0">
              <td colspan="8">
                <div class="attendance-empty-state">
                  <i class="bi bi-calendar-x empty-state-icon" aria-hidden="true"></i>
                  <h2>No attendance records found</h2>
                  <p>Try changing or clearing the filters.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer-control">
        <span class="table-pagination-info">
          Showing {{ firstItem }}–{{ lastItem }} of {{ pagination.total }} records
        </span>
        <nav aria-label="Attendance pages">
          <ul class="pagination mb-0">
            <li class="page-item" :class="{ disabled: pagination.currentPage <= 1 }">
              <button
                class="page-link"
                type="button"
                :disabled="pagination.currentPage <= 1 || isLoading"
                @click="loadAttendance(pagination.currentPage - 1)"
              >
                Previous
              </button>
            </li>
            <li class="page-item active">
              <span class="page-link">
                {{ pagination.currentPage }} / {{ pagination.lastPage }}
              </span>
            </li>
            <li class="page-item" :class="{ disabled: pagination.currentPage >= pagination.lastPage }">
              <button
                class="page-link"
                type="button"
                :disabled="pagination.currentPage >= pagination.lastPage || isLoading"
                @click="loadAttendance(pagination.currentPage + 1)"
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </section>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  attendanceErrorMessage,
  attendanceStatuses,
  attendanceStatus,
  displayAttendanceDate,
  displayAttendanceTime,
  getAttendanceCapabilities,
  getMyAttendanceList
} from '../../services/attendanceService'

const route = useRoute()
const router = useRouter()
const attendances = ref([])
const capabilities = ref(null)
const isLoading = ref(true)
const forbidden = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const filters = reactive({
  date: '',
  status: ''
})
const pagination = reactive({
  currentPage: 1,
  lastPage: 1,
  perPage: 15,
  total: 0
})

const firstItem = computed(() => (
  pagination.total ? (pagination.currentPage - 1) * pagination.perPage + 1 : 0
))
const lastItem = computed(() => Math.min(
  pagination.currentPage * pagination.perPage,
  pagination.total
))

async function loadAttendance(page = 1) {
  isLoading.value = true
  forbidden.value = false
  errorMessage.value = ''

  try {
    if (!capabilities.value) {
      capabilities.value = await getAttendanceCapabilities()
    }

    const params = {
      page,
      per_page: pagination.perPage,
      date: filters.date || undefined,
      status: filters.status || undefined
    }
    const response = await getMyAttendanceList(params)
    attendances.value = response?.data || []
    pagination.currentPage = response?.meta?.current_page || page
    pagination.lastPage = response?.meta?.last_page || 1
    pagination.perPage = response?.meta?.per_page || 15
    pagination.total = response?.meta?.total || 0

  } catch (error) {
    if (error.response?.status === 403) {
      forbidden.value = true
    }
    errorMessage.value = attendanceErrorMessage(error, 'Attendance records could not be loaded.')
  } finally {
    isLoading.value = false
  }
}

function applyFilters() {
  loadAttendance(1)
}

function clearFilters() {
  filters.date = ''
  filters.status = ''
  loadAttendance(1)
}

onMounted(() => {
  if (route.query.saved === '1') {
    successMessage.value = 'Attendance was saved successfully.'
    router.replace({ name: 'attendance-list' })
  }

  loadAttendance()
})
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

.attendance-list-card {
  padding: 0;
}

.attendance-filters {
  align-items: end;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1.5rem;
}

.attendance-filter-field {
  flex: 1 1 170px;
  min-width: 150px;
}

.attendance-filter-actions {
  display: flex;
  gap: 0.5rem;
}

.attendance-table-scroll {
  overflow-x: auto;
}

.attendance-table {
  min-width: 900px;
}

.attendance-employee-name {
  color: var(--text-main);
  font-size: 0.875rem;
  font-weight: 700;
}

.attendance-remarks {
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attendance-row-actions {
  display: flex;
  gap: 0.35rem;
}

.attendance-icon-button {
  align-items: center;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  color: var(--brand-forest-medium);
  display: inline-flex;
  height: 34px;
  justify-content: center;
  padding: 0;
  width: 34px;
}

.attendance-icon-button:hover {
  background: var(--brand-lime-translucent);
  color: var(--brand-forest-dark);
}

.attendance-empty-state {
  color: var(--text-muted-green);
  padding: 3rem 1rem;
  text-align: center;
}

.attendance-empty-state h2 {
  color: var(--text-main);
  font-size: 1.05rem;
  margin: 0.75rem 0 0.35rem;
}

.attendance-empty-state p {
  margin: 0;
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

@media (max-width: 767.98px) {
  .attendance-filters {
    align-items: stretch;
    flex-direction: column;
  }

  .attendance-filter-field,
  .attendance-filter-actions {
    width: 100%;
  }

  .attendance-filter-actions > button {
    flex: 1;
  }

  .table-footer-control {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
