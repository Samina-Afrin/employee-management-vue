<template>
  <section class="container-fluid pt-3 loan-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Loans</h1>
        <p class="page-subtitle">View your loan applications and current status.</p>
      </div>
      <router-link class="btn loan-primary-button" :to="{ name: 'loan-create' }">
        <i class="bi bi-plus-lg me-2" aria-hidden="true"></i>
        Apply Loan
      </router-link>
    </div>

    <nav class="loan-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Loans</span>
    </nav>

    <section v-if="isLoading" class="card loan-state-card" role="status">
      <div class="loan-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading loan records</h2>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card loan-state-card" role="alert">
      <div class="loan-state">
        <i class="bi bi-exclamation-circle loan-state-icon" aria-hidden="true"></i>
        <h2>Unable to load loan records</h2>
        <p>{{ errorMessage }}</p>
        <button class="btn loan-primary-button" type="button" @click="loadLoans">Retry</button>
      </div>
    </section>

    <section v-else class="card loan-list-card">
      <form class="loan-filters" @submit.prevent="applyFilters">
        <div class="loan-filter-field">
          <label class="form-label-custom" for="loan-type-filter">Loan Type</label>
          <select id="loan-type-filter" v-model="filters.loan_type" class="form-select-custom">
            <option value="">All types</option>
            <option value="short_term">Short Term</option>
            <option value="long_term">Long Term</option>
          </select>
        </div>
        <div class="loan-filter-field">
          <label class="form-label-custom" for="loan-status-filter">Status</label>
          <select id="loan-status-filter" v-model="filters.status" class="form-select-custom">
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="paid">Paid</option>
          </select>
        </div>
        <div class="loan-filter-actions">
          <button class="btn loan-primary-button" type="submit">Apply</button>
          <button class="btn loan-secondary-button" type="button" @click="clearFilters">Clear</button>
        </div>
      </form>

      <div class="loan-table-scroll">
        <table class="table-custom loan-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Loan Type</th>
              <th>Amount</th>
              <th>Loan Date</th>
              <th>Purpose</th>
              <th>Month</th>
              <th>Status</th>
              <th>Remarks</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="loan in loans" :key="loan.id">
              <td>
                <strong>{{ loan.employee?.name || '—' }}</strong>
                <small v-if="loan.employee?.employee_code" class="table-user-sub d-block">
                  {{ loan.employee.employee_code }}
                </small>
              </td>
              <td>{{ loan.loan_type_label }}</td>
              <td>{{ displayLoanAmount(loan.amount) }}</td>
              <td>{{ displayLoanDate(loan.loan_date) }}</td>
              <td>{{ loan.purpose || '—' }}</td>
              <td>{{ displayLoanMonth(loan.month, loan.year) }}</td>
              <td><span :class="['badge-table', loanStatusClass(loan.status)]">{{ loan.status_label }}</span></td>
              <td>{{ loan.remarks || '—' }}</td>
              <td>
                <router-link
                  class="btn loan-icon-button"
                  :to="{ name: 'loan-details', params: { id: loan.id } }"
                  :aria-label="`View loan ${loan.id} details`"
                >
                  <i class="bi bi-eye" aria-hidden="true"></i>
                </router-link>
              </td>
            </tr>
            <tr v-if="loans.length === 0">
              <td colspan="9">
                <div class="loan-empty-state">
                  <i class="bi bi-cash-stack" aria-hidden="true"></i>
                  <h2>No loan records found</h2>
                  <router-link class="btn loan-primary-button" :to="{ name: 'loan-create' }">Apply Loan</router-link>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer-control">
        <span class="table-pagination-info">Showing {{ firstItem }}–{{ lastItem }} of {{ pagination.total }} records</span>
        <nav aria-label="Loan pages">
          <ul class="pagination mb-0">
            <li class="page-item" :class="{ disabled: pagination.currentPage <= 1 }">
              <button class="page-link" type="button" :disabled="pagination.currentPage <= 1" @click="loadLoans(pagination.currentPage - 1)">Previous</button>
            </li>
            <li class="page-item active"><span class="page-link">{{ pagination.currentPage }} / {{ pagination.lastPage }}</span></li>
            <li class="page-item" :class="{ disabled: pagination.currentPage >= pagination.lastPage }">
              <button class="page-link" type="button" :disabled="pagination.currentPage >= pagination.lastPage" @click="loadLoans(pagination.currentPage + 1)">Next</button>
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
  displayLoanAmount,
  displayLoanDate,
  displayLoanMonth,
  getMyLoanList,
  loanErrorMessage,
  loanStatusClass
} from '../../services/loanService'

const loans = ref([])
const isLoading = ref(true)
const errorMessage = ref('')
const filters = reactive({ loan_type: '', status: '' })
const pagination = reactive({ currentPage: 1, lastPage: 1, perPage: 15, total: 0 })
const firstItem = computed(() => pagination.total ? (pagination.currentPage - 1) * pagination.perPage + 1 : 0)
const lastItem = computed(() => Math.min(pagination.currentPage * pagination.perPage, pagination.total))

async function loadLoans(page = 1) {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const response = await getMyLoanList({
      page,
      per_page: pagination.perPage,
      loan_type: filters.loan_type || undefined,
      status: filters.status || undefined
    })
    loans.value = response?.data || []
    pagination.currentPage = response?.meta?.current_page || page
    pagination.lastPage = response?.meta?.last_page || 1
    pagination.perPage = response?.meta?.per_page || 15
    pagination.total = response?.meta?.total || 0
  } catch (error) {
    errorMessage.value = loanErrorMessage(error, 'Your loan records could not be loaded.')
  } finally {
    isLoading.value = false
  }
}

function applyFilters() { loadLoans(1) }
function clearFilters() {
  filters.loan_type = ''
  filters.status = ''
  loadLoans(1)
}

onMounted(() => loadLoans())
</script>

<style scoped>
.loan-page { padding-bottom: 2rem; }
.loan-primary-button, .loan-secondary-button { border-radius: var(--radius-md); font-weight: 700; padding: .65rem 1rem; }
.loan-primary-button { background: var(--brand-forest-medium); border: 1px solid var(--brand-forest-medium); color: #fff; }
.loan-primary-button:hover { background: var(--brand-forest-dark); color: #fff; }
.loan-secondary-button { background: var(--card-background); border: 1px solid var(--border-light); color: var(--brand-forest-medium); }
.loan-breadcrumb { align-items: center; display: flex; gap: .65rem; margin: -1rem 0 1.25rem; color: var(--text-muted-green); }
.loan-breadcrumb a { color: var(--brand-forest-medium); text-decoration: none; }
.loan-list-card { padding: 0; }
.loan-filters { align-items: end; display: flex; flex-wrap: wrap; gap: 1rem; padding: 1.5rem; }
.loan-filter-field { flex: 1 1 180px; min-width: 150px; }
.loan-filter-actions { display: flex; gap: .5rem; }
.loan-table-scroll { overflow-x: auto; }
.loan-table { min-width: 1120px; }
.loan-icon-button { align-items: center; border: 1px solid var(--border-light); border-radius: var(--radius-md); color: var(--brand-forest-medium); display: inline-flex; height: 34px; justify-content: center; width: 34px; }
.loan-empty-state, .loan-state { color: var(--text-muted-green); padding: 3rem 1rem; text-align: center; }
.loan-empty-state h2, .loan-state h2 { color: var(--text-main); font-size: 1.05rem; }
.loan-state-card { min-height: 300px; }
.loan-state-icon { color: #b54747; font-size: 2rem; }
</style>
