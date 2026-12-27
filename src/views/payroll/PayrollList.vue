<template>
  <section class="container-fluid pt-3 payroll-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Payroll</h1>
        <p class="page-subtitle">Review your payroll history and payment status.</p>
      </div>
    </div>

    <nav class="payroll-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Payroll</span>
    </nav>

    <section v-if="isLoading" class="card payroll-state-card" role="status" aria-live="polite">
      <div class="payroll-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading payroll records</h2>
        <p>Please wait while your records are retrieved.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card payroll-state-card" role="alert">
      <div class="payroll-state">
        <div class="payroll-state-icon" aria-hidden="true">
          <i :class="notFound ? 'bi bi-cash-stack' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>{{ notFound ? 'Payroll record not found' : 'Unable to load payroll' }}</h2>
        <p>{{ errorMessage }}</p>
        <button
          class="btn payroll-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadPayroll()"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
      </div>
    </section>

    <section v-else class="card payroll-list-card">
      <form class="payroll-filters" @submit.prevent="applyFilters">
        <div class="payroll-filter-field">
          <label class="form-label-custom" for="payroll-month-filter">Month</label>
          <select id="payroll-month-filter" v-model="filters.month" class="form-select-custom">
            <option value="">All months</option>
            <option v-for="month in months" :key="month.value" :value="String(month.value)">
              {{ month.label }}
            </option>
          </select>
        </div>

        <div class="payroll-filter-field">
          <label class="form-label-custom" for="payroll-year-filter">Year</label>
          <input
            id="payroll-year-filter"
            v-model="filters.year"
            class="form-control-custom"
            type="number"
            min="1000"
            max="9999"
          >
        </div>

        <div class="payroll-filter-actions">
          <button class="btn payroll-primary-button" type="submit" :disabled="isLoading">
            <i class="bi bi-funnel me-2" aria-hidden="true"></i>
            Apply
          </button>
          <button
            class="btn payroll-secondary-button"
            type="button"
            :disabled="isLoading"
            @click="clearFilters"
          >
            Clear
          </button>
        </div>
      </form>

      <div class="payroll-table-scroll">
        <table class="table-custom payroll-table">
          <thead>
            <tr>
              <th scope="col">Pay Period</th>
              <th scope="col">Basic Salary</th>
              <th scope="col">Allowances</th>
              <th scope="col">Deductions</th>
              <th scope="col">Gross Salary</th>
              <th scope="col">Net Salary</th>
              <th scope="col">Payment Status</th>
              <th scope="col">Payment Date</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="payroll in payrolls" :key="payroll.id">
              <td>{{ displayPayrollPeriod(payroll.month, payroll.year) }}</td>
              <td>{{ displayPayrollAmount(payroll.basic_salary) }}</td>
              <td>{{ displayPayrollAmount(payroll.total_allowance) }}</td>
              <td>{{ displayPayrollAmount(payroll.total_deduction) }}</td>
              <td>{{ displayPayrollAmount(payroll.gross_salary) }}</td>
              <td class="payroll-net-salary">{{ displayPayrollAmount(payroll.net_salary) }}</td>
              <td>
                <span :class="['badge-table', payrollStatusClass(payroll.status)]">
                  {{ payrollStatusLabel(payroll.status) }}
                </span>
              </td>
              <td>{{ displayPayrollDate(payroll.payment_date) }}</td>
              <td>
                <div class="payroll-row-actions">
                  <router-link
                    class="btn payroll-icon-button"
                    :to="{ name: 'payroll-details', params: { id: payroll.id } }"
                    :aria-label="`View payroll for ${displayPayrollPeriod(payroll.month, payroll.year)}`"
                    title="View payroll details"
                  >
                    <i class="bi bi-eye" aria-hidden="true"></i>
                  </router-link>
                  <router-link
                    class="btn payroll-icon-button"
                    :to="{ name: 'payroll-payslip', params: { id: payroll.id } }"
                    :aria-label="`View payslip for ${displayPayrollPeriod(payroll.month, payroll.year)}`"
                    title="View payslip"
                  >
                    <i class="bi bi-file-earmark-text" aria-hidden="true"></i>
                  </router-link>
                </div>
              </td>
            </tr>
            <tr v-if="payrolls.length === 0">
              <td colspan="9">
                <div class="payroll-empty-state">
                  <i class="bi bi-cash-stack empty-state-icon" aria-hidden="true"></i>
                  <h2>No payroll records found</h2>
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
        <nav aria-label="Payroll pages">
          <ul class="pagination mb-0">
            <li class="page-item" :class="{ disabled: pagination.currentPage <= 1 }">
              <button
                class="page-link"
                type="button"
                :disabled="pagination.currentPage <= 1 || isLoading"
                @click="loadPayroll(pagination.currentPage - 1)"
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
                @click="loadPayroll(pagination.currentPage + 1)"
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
import {
  displayPayrollAmount,
  displayPayrollDate,
  displayPayrollPeriod,
  getMyPayrollList,
  payrollErrorMessage,
  payrollStatusClass,
  payrollStatusLabel
} from '../../services/payrollService'

const months = Array.from({ length: 12 }, (_, index) => ({
  value: index + 1,
  label: new Intl.DateTimeFormat(undefined, {
    month: 'long',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(2020, index, 1)))
}))
const payrolls = ref([])
const isLoading = ref(true)
const errorMessage = ref('')
const notFound = ref(false)
const filters = reactive({
  month: '',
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

async function loadPayroll(page = 1) {
  isLoading.value = true
  errorMessage.value = ''
  notFound.value = false

  try {
    const response = await getMyPayrollList({
      page,
      per_page: pagination.perPage,
      month: filters.month || undefined,
      year: filters.year || undefined
    })

    payrolls.value = response?.data || []
    pagination.currentPage = response?.meta?.current_page || page
    pagination.lastPage = response?.meta?.last_page || 1
    pagination.perPage = response?.meta?.per_page || 15
    pagination.total = response?.meta?.total || 0
  } catch (error) {
    notFound.value = error.response?.status === 404
    errorMessage.value = payrollErrorMessage(error, 'Your payroll records could not be loaded.')
  } finally {
    isLoading.value = false
  }
}

function applyFilters() {
  loadPayroll(1)
}

function clearFilters() {
  filters.month = ''
  filters.year = ''
  loadPayroll(1)
}

onMounted(loadPayroll)
</script>

<style scoped>
.payroll-page {
  padding-bottom: 2rem;
}

.payroll-primary-button,
.payroll-secondary-button {
  border-radius: var(--radius-md);
  font-weight: 700;
  padding: 0.65rem 1rem;
}

.payroll-primary-button {
  background: var(--brand-forest-medium);
  border: 1px solid var(--brand-forest-medium);
  color: #fff;
}

.payroll-primary-button:hover {
  background: var(--brand-forest-dark);
  border-color: var(--brand-forest-dark);
  color: #fff;
}

.payroll-secondary-button {
  background: var(--card-background);
  border: 1px solid var(--border-light);
  color: var(--brand-forest-medium);
}

.payroll-breadcrumb {
  align-items: center;
  color: var(--text-muted-green);
  display: flex;
  font-size: 0.85rem;
  gap: 0.65rem;
  margin: -1rem 0 1.25rem;
}

.payroll-breadcrumb a {
  color: var(--brand-forest-medium);
  text-decoration: none;
}

.payroll-list-card {
  padding: 0;
}

.payroll-filters {
  align-items: end;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1.5rem;
}

.payroll-filter-field {
  flex: 1 1 170px;
  min-width: 150px;
}

.payroll-filter-actions,
.payroll-row-actions {
  display: flex;
  gap: 0.5rem;
}

.payroll-table-scroll {
  overflow-x: auto;
}

.payroll-table {
  min-width: 1120px;
}

.payroll-net-salary {
  color: var(--brand-forest-dark);
  font-weight: 700;
}

.payroll-icon-button {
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

.payroll-icon-button:hover {
  background: var(--brand-lime-translucent);
  color: var(--brand-forest-dark);
}

.payroll-empty-state {
  color: var(--text-muted-green);
  padding: 3rem 1rem;
  text-align: center;
}

.payroll-empty-state h2 {
  color: var(--text-main);
  font-size: 1.05rem;
  margin: 0.75rem 0 0.35rem;
}

.payroll-empty-state p {
  margin: 0;
}

.payroll-state-card {
  min-height: 300px;
}

.payroll-state {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: auto;
  max-width: 460px;
  min-height: 250px;
  text-align: center;
}

.payroll-state h2 {
  font-size: 1.2rem;
  margin: 1rem 0 0.5rem;
}

.payroll-state p {
  color: var(--text-muted-green);
  margin-bottom: 1.25rem;
}

.payroll-state-icon {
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
  .payroll-filters {
    align-items: stretch;
    flex-direction: column;
  }

  .payroll-filter-field,
  .payroll-filter-actions {
    width: 100%;
  }

  .payroll-filter-actions > button {
    flex: 1;
  }

  .table-footer-control {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
