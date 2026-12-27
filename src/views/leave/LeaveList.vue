<template>
  <section class="container-fluid pt-3 leave-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Leave</h1>
        <p class="page-subtitle">Review your leave requests and their current status.</p>
      </div>
      <router-link class="btn leave-primary-button" :to="{ name: 'leave-create' }">
        <i class="bi bi-plus-lg me-2" aria-hidden="true"></i>
        Apply Leave
      </router-link>
    </div>

    <nav class="leave-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Leave</span>
    </nav>

    <div v-if="successMessage" class="alert alert-success" role="status">
      {{ successMessage }}
    </div>

    <section v-if="isLoading" class="card leave-state-card" role="status" aria-live="polite">
      <div class="leave-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading leave records</h2>
        <p>Please wait while your records are retrieved.</p>
      </div>
    </section>

    <section v-else-if="forbidden" class="card leave-state-card" role="alert">
      <div class="leave-state">
        <div class="leave-state-icon" aria-hidden="true">
          <i class="bi bi-shield-lock"></i>
        </div>
        <h2>Leave access restricted</h2>
        <p>{{ errorMessage }}</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card leave-state-card" role="alert">
      <div class="leave-state">
        <div class="leave-state-icon" aria-hidden="true">
          <i class="bi bi-exclamation-circle"></i>
        </div>
        <h2>Unable to load leave records</h2>
        <p>{{ errorMessage }}</p>
        <button
          class="btn leave-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadLeaves"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
      </div>
    </section>

    <section v-else class="card leave-list-card">
      <form class="leave-filters" @submit.prevent="applyFilters">
        <div class="leave-filter-field">
          <label class="form-label-custom" for="leave-type-filter">Leave type</label>
          <select id="leave-type-filter" v-model="filters.leave_type" class="form-select-custom">
            <option value="">All types</option>
            <option
              v-for="type in leaveOptions.leave_types"
              :key="type.value"
              :value="String(type.value)"
            >
              {{ type.label }}
            </option>
          </select>
        </div>

        <div class="leave-filter-field">
          <label class="form-label-custom" for="leave-status-filter">Status</label>
          <select id="leave-status-filter" v-model="filters.status" class="form-select-custom">
            <option value="">All statuses</option>
            <option
              v-for="status in leaveOptions.statuses"
              :key="status.value"
              :value="String(status.value)"
            >
              {{ status.label }}
            </option>
          </select>
        </div>

        <div class="leave-filter-field">
          <label class="form-label-custom" for="leave-year-filter">Year</label>
          <input
            id="leave-year-filter"
            v-model="filters.year"
            class="form-control-custom"
            type="number"
            min="1900"
            max="9999"
          >
        </div>

        <div class="leave-filter-actions">
          <button class="btn leave-primary-button" type="submit" :disabled="isLoading">
            <i class="bi bi-funnel me-2" aria-hidden="true"></i>
            Apply
          </button>
          <button
            class="btn leave-secondary-button"
            type="button"
            :disabled="isLoading"
            @click="clearFilters"
          >
            Clear
          </button>
        </div>
      </form>

      <div class="leave-table-scroll">
        <table class="table-custom leave-table">
          <thead>
            <tr>
              <th scope="col">Leave Type</th>
              <th scope="col">Start Date</th>
              <th scope="col">End Date</th>
              <th scope="col">Total Days</th>
              <th scope="col">Application Date</th>
              <th scope="col">Yearly Limit</th>
              <th scope="col">Status</th>
              <th scope="col">Reason</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="leave in leaves" :key="leave.id">
              <td>{{ leave.leave_type_label }}</td>
              <td>{{ displayLeaveDate(leave.start_date) }}</td>
              <td>{{ displayLeaveDate(leave.end_date) }}</td>
              <td>{{ displayLeaveDays(leave.total_days) }}</td>
              <td>{{ displayLeaveDate(leave.application_date) }}</td>
              <td>
                <div>{{ displayLeaveDays(leave.yearly_limit_days) }} days</div>
                <small v-if="leave.remaining_balance !== null" class="table-user-sub">
                  {{ displayLeaveDays(leave.remaining_balance) }} remaining
                </small>
              </td>
              <td>
                <span :class="['badge-table', leaveStatusClass(leave.status)]">
                  {{ leave.status_label }}
                </span>
              </td>
              <td class="leave-reason">{{ leave.reason || '—' }}</td>
              <td>
                <router-link
                  class="btn leave-icon-button"
                  :to="{ name: 'leave-details', params: { id: leave.id } }"
                  :aria-label="`View ${leave.leave_type_label} leave details`"
                  title="View leave details"
                >
                  <i class="bi bi-eye" aria-hidden="true"></i>
                </router-link>
              </td>
            </tr>
            <tr v-if="leaves.length === 0">
              <td colspan="9">
                <div class="leave-empty-state">
                  <i class="bi bi-calendar2-x empty-state-icon" aria-hidden="true"></i>
                  <h2>No leave records found</h2>
                  <p>Try changing or clearing the filters, or apply for leave.</p>
                  <router-link class="btn leave-primary-button" :to="{ name: 'leave-create' }">
                    Apply Leave
                  </router-link>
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
        <nav aria-label="Leave pages">
          <ul class="pagination mb-0">
            <li class="page-item" :class="{ disabled: pagination.currentPage <= 1 }">
              <button
                class="page-link"
                type="button"
                :disabled="pagination.currentPage <= 1 || isLoading"
                @click="loadLeaves(pagination.currentPage - 1)"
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
                @click="loadLeaves(pagination.currentPage + 1)"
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
  displayLeaveDate,
  displayLeaveDays,
  getMyLeaveList,
  getMyLeaveOptions,
  leaveErrorMessage,
  leaveStatusClass
} from '../../services/leaveService'

const route = useRoute()
const router = useRouter()
const leaves = ref([])
const leaveOptions = ref({ leave_types: [], statuses: [] })
const optionsLoaded = ref(false)
const isLoading = ref(true)
const forbidden = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const filters = reactive({
  leave_type: '',
  status: '',
  year: ''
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

async function loadLeaves(page = 1) {
  isLoading.value = true
  forbidden.value = false
  errorMessage.value = ''

  try {
    if (!optionsLoaded.value) {
      leaveOptions.value = await getMyLeaveOptions(
        filters.year ? { year: filters.year } : {}
      )
      optionsLoaded.value = true
    }

    const response = await getMyLeaveList({
      page,
      per_page: pagination.perPage,
      leave_type: filters.leave_type || undefined,
      status: filters.status || undefined,
      year: filters.year || undefined
    })

    leaves.value = response?.data || []
    pagination.currentPage = response?.meta?.current_page || page
    pagination.lastPage = response?.meta?.last_page || 1
    pagination.perPage = response?.meta?.per_page || 15
    pagination.total = response?.meta?.total || 0
  } catch (error) {
    forbidden.value = error.response?.status === 403
    errorMessage.value = leaveErrorMessage(error, 'Your leave records could not be loaded.')
  } finally {
    isLoading.value = false
  }
}

function applyFilters() {
  loadLeaves(1)
}

function clearFilters() {
  filters.leave_type = ''
  filters.status = ''
  filters.year = ''
  loadLeaves(1)
}

onMounted(() => {
  if (route.query.applied === '1') {
    successMessage.value = 'Your leave application was submitted successfully.'
    router.replace({ name: 'leave-list' })
  }

  loadLeaves()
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

.leave-list-card {
  padding: 0;
}

.leave-filters {
  align-items: end;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1.5rem;
}

.leave-filter-field {
  flex: 1 1 170px;
  min-width: 150px;
}

.leave-filter-actions {
  display: flex;
  gap: 0.5rem;
}

.leave-table-scroll {
  overflow-x: auto;
}

.leave-table {
  min-width: 1050px;
}

.leave-reason {
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.leave-icon-button {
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

.leave-icon-button:hover {
  background: var(--brand-lime-translucent);
  color: var(--brand-forest-dark);
}

.leave-empty-state {
  color: var(--text-muted-green);
  padding: 3rem 1rem;
  text-align: center;
}

.leave-empty-state h2 {
  color: var(--text-main);
  font-size: 1.05rem;
  margin: 0.75rem 0 0.35rem;
}

.leave-empty-state p {
  margin: 0 0 1rem;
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
  .leave-filters {
    align-items: stretch;
    flex-direction: column;
  }

  .leave-filter-field,
  .leave-filter-actions {
    width: 100%;
  }

  .leave-filter-actions > button {
    flex: 1;
  }

  .table-footer-control {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
