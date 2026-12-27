<template>
  <section class="container-fluid pt-3 attendance-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Attendance Details</h1>
        <p class="page-subtitle">View the attendance record and employee reference.</p>
      </div>
    </div>

    <nav class="attendance-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <router-link :to="{ name: 'attendance-list' }">Attendance</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Details</span>
    </nav>

    <section v-if="isLoading" class="card attendance-state-card" role="status" aria-live="polite">
      <div class="attendance-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading attendance details</h2>
        <p>Please wait while the record is retrieved.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card attendance-state-card" role="alert">
      <div class="attendance-state">
        <div class="attendance-state-icon" aria-hidden="true">
          <i :class="notFound ? 'bi bi-calendar-x' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>{{ notFound ? 'Attendance record not found' : 'Unable to load attendance details' }}</h2>
        <p>{{ errorMessage }}</p>
        <button
          v-if="!invalidId"
          class="btn attendance-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadAttendance"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
        <router-link class="btn attendance-secondary-button" :to="{ name: 'attendance-list' }">
          Back to Attendance
        </router-link>
      </div>
    </section>

    <section v-else-if="attendance" class="card attendance-details-card">
      <div class="card-header">
        <h2 class="card-title">Attendance record</h2>
        <span :class="['badge-table', attendanceStatus(attendance.status).badgeClass]">
          {{ attendanceStatus(attendance.status).label }}
        </span>
      </div>

      <dl class="attendance-details-grid">
        <div class="attendance-detail">
          <dt>Employee name</dt>
          <dd>{{ attendance.employee?.name || 'Employee unavailable' }}</dd>
        </div>
        <div class="attendance-detail">
          <dt>Employee code</dt>
          <dd>{{ attendance.employee?.employee_code || '—' }}</dd>
        </div>
        <div class="attendance-detail">
          <dt>Attendance date</dt>
          <dd>{{ displayAttendanceDate(attendance.attendance_date) }}</dd>
        </div>
        <div class="attendance-detail">
          <dt>Attendance status</dt>
          <dd>{{ attendanceStatus(attendance.status).label }}</dd>
        </div>
        <div class="attendance-detail">
          <dt>Check-in time</dt>
          <dd>{{ displayAttendanceTime(attendance.check_in) }}</dd>
        </div>
        <div class="attendance-detail">
          <dt>Check-out time</dt>
          <dd>{{ displayAttendanceTime(attendance.check_out) }}</dd>
        </div>
        <div class="attendance-detail attendance-detail-wide">
          <dt>Remarks</dt>
          <dd>{{ attendance.remarks || '—' }}</dd>
        </div>
      </dl>

      <div class="attendance-details-actions">
        <router-link class="btn attendance-secondary-button" :to="{ name: 'attendance-list' }">
          <i class="bi bi-arrow-left me-2" aria-hidden="true"></i>
          Back to Attendance
        </router-link>
      </div>
    </section>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  attendanceErrorMessage,
  attendanceStatus,
  displayAttendanceDate,
  displayAttendanceTime,
  getMyAttendanceById
} from '../../services/attendanceService'

const route = useRoute()
const attendance = ref(null)
const isLoading = ref(true)
const errorMessage = ref('')
const notFound = ref(false)
const invalidId = ref(false)

async function loadAttendance() {
  isLoading.value = true
  errorMessage.value = ''
  notFound.value = false
  invalidId.value = false

  const id = String(route.params.id || '')
  if (!/^[1-9]\d*$/.test(id)) {
    invalidId.value = true
    errorMessage.value = 'The attendance ID in this URL is invalid.'
    isLoading.value = false
    return
  }

  try {
    attendance.value = await getMyAttendanceById(id)
  } catch (error) {
    notFound.value = error.response?.status === 404
    errorMessage.value = attendanceErrorMessage(error, 'Attendance details could not be loaded.')
  } finally {
    isLoading.value = false
  }
}

onMounted(loadAttendance)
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

.attendance-details-card {
  max-width: 1000px;
}

.attendance-details-grid {
  display: grid;
  gap: 1.25rem 1.5rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
}

.attendance-detail {
  border-bottom: 1px solid var(--border-light);
  min-width: 0;
  padding-bottom: 0.85rem;
}

.attendance-detail dt {
  color: var(--text-muted-green);
  font-size: 0.78rem;
  font-weight: 700;
  margin-bottom: 0.35rem;
}

.attendance-detail dd {
  color: var(--text-main);
  font-size: 0.95rem;
  font-weight: 700;
  margin: 0;
  overflow-wrap: anywhere;
}

.attendance-detail-wide {
  grid-column: 1 / -1;
}

.attendance-details-actions {
  border-top: 1px solid var(--border-light);
  margin-top: 1.25rem;
  padding-top: 1.25rem;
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
  .attendance-details-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .attendance-detail-wide {
    grid-column: auto;
  }
}
</style>
