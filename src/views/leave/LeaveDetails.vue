<template>
  <section class="container-fluid pt-3 leave-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Leave Details</h1>
        <p class="page-subtitle">View your leave request and its approval information.</p>
      </div>
    </div>

    <nav class="leave-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <router-link :to="{ name: 'leave-list' }">Leave</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Details</span>
    </nav>

    <section v-if="isLoading" class="card leave-state-card" role="status" aria-live="polite">
      <div class="leave-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading leave details</h2>
        <p>Please wait while the record is retrieved.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card leave-state-card" role="alert">
      <div class="leave-state">
        <div class="leave-state-icon" aria-hidden="true">
          <i :class="notFound ? 'bi bi-calendar2-x' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>{{ notFound ? 'Leave record not found' : 'Unable to load leave details' }}</h2>
        <p>{{ errorMessage }}</p>
        <button
          v-if="!invalidId"
          class="btn leave-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadLeave"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
        <router-link class="btn leave-secondary-button" :to="{ name: 'leave-list' }">
          Back to Leave
        </router-link>
      </div>
    </section>

    <section v-else-if="leave" class="card leave-details-card">
      <div class="leave-details-header">
        <div>
          <h2>{{ leave.leave_type_label }} leave</h2>
          <span class="leave-application-date">
            Applied {{ displayLeaveDate(leave.application_date) }}
          </span>
        </div>
        <span :class="['badge-table', leaveStatusClass(leave.status)]">
          {{ leave.status_label }}
        </span>
      </div>

      <div class="leave-details-section">
        <h3>Leave Information</h3>
        <dl class="leave-details-grid">
          <div class="leave-detail">
            <dt>Leave type</dt>
            <dd>{{ leave.leave_type_label }}</dd>
          </div>
          <div class="leave-detail">
            <dt>Leave year</dt>
            <dd>{{ leave.leave_year }}</dd>
          </div>
          <div class="leave-detail">
            <dt>Start date</dt>
            <dd>{{ displayLeaveDate(leave.start_date) }}</dd>
          </div>
          <div class="leave-detail">
            <dt>End date</dt>
            <dd>{{ displayLeaveDate(leave.end_date) }}</dd>
          </div>
          <div class="leave-detail">
            <dt>Total days</dt>
            <dd>{{ displayLeaveDays(leave.total_days) }}</dd>
          </div>
          <div class="leave-detail">
            <dt>Application date</dt>
            <dd>{{ displayLeaveDate(leave.application_date) }}</dd>
          </div>
          <div class="leave-detail">
            <dt>Yearly limit</dt>
            <dd>{{ displayLeaveDays(leave.yearly_limit_days) }} days</dd>
          </div>
          <div v-if="leave.remaining_balance !== null" class="leave-detail">
            <dt>Recorded remaining balance</dt>
            <dd>{{ displayLeaveDays(leave.remaining_balance) }} days</dd>
          </div>
          <div class="leave-detail leave-detail-wide">
            <dt>Reason</dt>
            <dd>{{ leave.reason || '—' }}</dd>
          </div>
        </dl>
      </div>

      <div v-if="leave.approver_name || leave.decision_note" class="leave-details-section">
        <h3>Approval Information</h3>
        <dl class="leave-details-grid">
          <div v-if="leave.approver_name" class="leave-detail">
            <dt>Reviewed by</dt>
            <dd>{{ leave.approver_name }}</dd>
          </div>
          <div v-if="leave.decision_note" class="leave-detail leave-detail-wide">
            <dt>Approval remarks</dt>
            <dd>{{ leave.decision_note }}</dd>
          </div>
        </dl>
      </div>

      <div class="leave-details-actions">
        <router-link class="btn leave-secondary-button" :to="{ name: 'leave-list' }">
          <i class="bi bi-arrow-left me-2" aria-hidden="true"></i>
          Back to Leave
        </router-link>
      </div>
    </section>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  displayLeaveDate,
  displayLeaveDays,
  getMyLeaveById,
  leaveErrorMessage,
  leaveStatusClass
} from '../../services/leaveService'

const route = useRoute()
const leave = ref(null)
const isLoading = ref(true)
const errorMessage = ref('')
const notFound = ref(false)
const invalidId = ref(false)

async function loadLeave() {
  isLoading.value = true
  errorMessage.value = ''
  notFound.value = false
  invalidId.value = false

  const id = String(route.params.id || '')
  if (!/^[1-9]\d*$/.test(id)) {
    invalidId.value = true
    errorMessage.value = 'The leave ID in this URL is invalid.'
    isLoading.value = false
    return
  }

  try {
    leave.value = await getMyLeaveById(id)
  } catch (error) {
    notFound.value = error.response?.status === 404
    errorMessage.value = leaveErrorMessage(error, 'Leave details could not be loaded.')
  } finally {
    isLoading.value = false
  }
}

onMounted(loadLeave)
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

.leave-details-card {
  max-width: 1000px;
}

.leave-details-header {
  align-items: center;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  padding-bottom: 1.25rem;
}

.leave-details-header h2 {
  color: var(--text-main);
  font-size: 1.2rem;
  margin: 0 0 0.3rem;
}

.leave-application-date {
  color: var(--text-muted-green);
  font-size: 0.85rem;
}

.leave-details-section + .leave-details-section {
  border-top: 1px solid var(--border-light);
  margin-top: 1.25rem;
  padding-top: 1.25rem;
}

.leave-details-section h3 {
  color: var(--brand-forest-dark);
  font-size: 1rem;
  margin: 0 0 1rem;
}

.leave-details-grid {
  display: grid;
  gap: 1.25rem 1.5rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
}

.leave-detail {
  border-bottom: 1px solid var(--border-light);
  min-width: 0;
  padding-bottom: 0.85rem;
}

.leave-detail dt {
  color: var(--text-muted-green);
  font-size: 0.78rem;
  font-weight: 700;
  margin-bottom: 0.35rem;
}

.leave-detail dd {
  color: var(--text-main);
  font-size: 0.95rem;
  font-weight: 700;
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.leave-detail-wide {
  grid-column: 1 / -1;
}

.leave-details-actions {
  border-top: 1px solid var(--border-light);
  margin-top: 1.25rem;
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

@media (max-width: 767.98px) {
  .leave-details-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .leave-detail-wide {
    grid-column: auto;
  }
}
</style>
