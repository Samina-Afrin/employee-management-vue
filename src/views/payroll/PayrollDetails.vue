<template>
  <section class="container-fluid pt-3 payroll-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Payroll Details</h1>
        <p class="page-subtitle">View the salary data for your payroll record.</p>
      </div>
      <router-link
        v-if="payroll"
        class="btn payroll-primary-button"
        :to="{ name: 'payroll-payslip', params: { id: payroll.id } }"
      >
        <i class="bi bi-file-earmark-text me-2" aria-hidden="true"></i>
        View Payslip
      </router-link>
    </div>

    <nav class="payroll-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <router-link :to="{ name: 'payroll-list' }">Payroll</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Details</span>
    </nav>

    <section v-if="isLoading" class="card payroll-state-card" role="status" aria-live="polite">
      <div class="payroll-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading payroll details</h2>
        <p>Please wait while the record is retrieved.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card payroll-state-card" role="alert">
      <div class="payroll-state">
        <div class="payroll-state-icon" aria-hidden="true">
          <i :class="notFound ? 'bi bi-cash-stack' : 'bi bi-exclamation-circle'"></i>
        </div>
        <h2>{{ notFound ? 'Payroll record not found' : 'Unable to load payroll details' }}</h2>
        <p>{{ errorMessage }}</p>
        <button
          v-if="!invalidId"
          class="btn payroll-primary-button"
          type="button"
          :disabled="isLoading"
          @click="loadPayroll"
        >
          <i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
          Retry
        </button>
        <router-link class="btn payroll-secondary-button" :to="{ name: 'payroll-list' }">
          Back to Payroll
        </router-link>
      </div>
    </section>

    <section v-else-if="payroll" class="payroll-details-content">
      <div class="card payroll-summary-card">
        <div class="payroll-record-heading">
          <div>
            <h2>{{ displayPayrollPeriod(payroll.month, payroll.year) }}</h2>
            <p>
              {{ payroll.employee?.name || 'Employee' }}
              <span v-if="payroll.employee?.employee_code">
                · {{ payroll.employee.employee_code }}
              </span>
            </p>
          </div>
          <span :class="['badge-table', payrollStatusClass(payroll.status)]">
            {{ payrollStatusLabel(payroll.status) }}
          </span>
        </div>

        <div class="payroll-summary-grid">
          <div class="payroll-summary-item">
            <span>Basic salary</span>
            <strong>{{ displayPayrollAmount(payroll.basic_salary) }}</strong>
          </div>
          <div class="payroll-summary-item">
            <span>Gross salary</span>
            <strong>{{ displayPayrollAmount(payroll.gross_salary) }}</strong>
          </div>
          <div class="payroll-summary-item payroll-summary-net">
            <span>Net salary</span>
            <strong>{{ displayPayrollAmount(payroll.net_salary) }}</strong>
          </div>
          <div class="payroll-summary-item">
            <span>Payment date</span>
            <strong>{{ displayPayrollDate(payroll.payment_date) }}</strong>
          </div>
        </div>

        <div class="payroll-employee-meta">
          <span v-if="payroll.employee?.department">
            <i class="bi bi-diagram-3 me-1" aria-hidden="true"></i>
            {{ payroll.employee.department }}
          </span>
          <span v-if="payroll.employee?.designation">
            <i class="bi bi-person-badge me-1" aria-hidden="true"></i>
            {{ payroll.employee.designation }}
          </span>
          <span v-if="payroll.employee?.joining_date">
            <i class="bi bi-calendar-check me-1" aria-hidden="true"></i>
            Joined {{ displayPayrollDate(payroll.employee.joining_date) }}
          </span>
        </div>
      </div>

      <div class="row g-4 mt-1">
        <div class="col-12 col-xl-6">
          <section class="card payroll-breakdown-card h-100">
            <h2>Earnings</h2>
            <table class="table-custom payroll-breakdown-table">
              <tbody>
                <tr>
                  <th scope="row">Basic salary</th>
                  <td>{{ displayPayrollAmount(payroll.basic_salary) }}</td>
                </tr>
                <tr v-for="(detail, index) in allowances" :key="`allowance-${index}`">
                  <th scope="row">{{ detail.title }}</th>
                  <td>{{ displayPayrollAmount(detail.amount) }}</td>
                </tr>
                <tr v-if="allowances.length === 0">
                  <td colspan="2" class="payroll-muted-row">No allowance details.</td>
                </tr>
                <tr class="payroll-breakdown-total">
                  <th scope="row">Total allowances</th>
                  <td>{{ displayPayrollAmount(payroll.total_allowance) }}</td>
                </tr>
                <tr class="payroll-breakdown-total">
                  <th scope="row">Gross salary</th>
                  <td>{{ displayPayrollAmount(payroll.gross_salary) }}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>

        <div class="col-12 col-xl-6">
          <section class="card payroll-breakdown-card h-100">
            <h2>Deductions</h2>
            <table class="table-custom payroll-breakdown-table">
              <tbody>
                <tr v-for="(detail, index) in deductions" :key="`deduction-${index}`">
                  <th scope="row">{{ detail.title }}</th>
                  <td>{{ displayPayrollAmount(detail.amount) }}</td>
                </tr>
                <tr v-if="deductions.length === 0">
                  <td colspan="2" class="payroll-muted-row">No deduction details.</td>
                </tr>
                <tr class="payroll-breakdown-total">
                  <th scope="row">Total deductions</th>
                  <td>{{ displayPayrollAmount(payroll.total_deduction) }}</td>
                </tr>
                <tr class="payroll-breakdown-net">
                  <th scope="row">Net salary</th>
                  <td>{{ displayPayrollAmount(payroll.net_salary) }}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      </div>

      <div class="payroll-details-actions">
        <router-link class="btn payroll-secondary-button" :to="{ name: 'payroll-list' }">
          <i class="bi bi-arrow-left me-2" aria-hidden="true"></i>
          Back to Payroll
        </router-link>
      </div>
    </section>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  displayPayrollAmount,
  displayPayrollDate,
  displayPayrollPeriod,
  getMyPayrollById,
  payrollErrorMessage,
  payrollStatusClass,
  payrollStatusLabel
} from '../../services/payrollService'

const route = useRoute()
const payroll = ref(null)
const isLoading = ref(true)
const errorMessage = ref('')
const notFound = ref(false)
const invalidId = ref(false)

const allowances = computed(() => (
  payroll.value?.details?.filter((detail) => detail.type === 'allowance') || []
))
const deductions = computed(() => (
  payroll.value?.details?.filter((detail) => detail.type === 'deduction') || []
))

async function loadPayroll() {
  isLoading.value = true
  errorMessage.value = ''
  notFound.value = false
  invalidId.value = false

  const id = String(route.params.id || '')
  if (!/^[1-9]\d*$/.test(id)) {
    invalidId.value = true
    errorMessage.value = 'The payroll ID in this URL is invalid.'
    isLoading.value = false
    return
  }

  try {
    payroll.value = await getMyPayrollById(id)
  } catch (error) {
    notFound.value = error.response?.status === 404
    errorMessage.value = payrollErrorMessage(error, 'Payroll details could not be loaded.')
  } finally {
    isLoading.value = false
  }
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

.payroll-details-content {
  padding-bottom: 1rem;
}

.payroll-record-heading {
  align-items: flex-start;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 1.25rem;
  padding-bottom: 1.1rem;
}

.payroll-record-heading h2 {
  color: var(--text-main);
  font-size: 1.2rem;
  margin: 0 0 0.35rem;
}

.payroll-record-heading p {
  color: var(--text-muted-green);
  margin: 0;
}

.payroll-summary-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.payroll-summary-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}

.payroll-summary-item span {
  color: var(--text-muted-green);
  font-size: 0.8rem;
  font-weight: 700;
}

.payroll-summary-item strong {
  color: var(--text-main);
  overflow-wrap: anywhere;
}

.payroll-summary-net strong {
  color: var(--brand-forest-dark);
}

.payroll-employee-meta {
  border-top: 1px solid var(--border-light);
  color: var(--text-muted-green);
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem 1.25rem;
  margin-top: 1.25rem;
  padding-top: 1rem;
}

.payroll-breakdown-card h2 {
  color: var(--brand-forest-dark);
  font-size: 1rem;
  margin: 0 0 1rem;
}

.payroll-breakdown-table {
  margin: 0;
}

.payroll-breakdown-table th,
.payroll-breakdown-table td {
  border-bottom: 1px solid var(--border-light);
  padding: 0.7rem 0;
}

.payroll-breakdown-table th {
  color: var(--text-main);
  font-weight: 600;
}

.payroll-breakdown-table td {
  color: var(--text-main);
  text-align: right;
  white-space: nowrap;
}

.payroll-breakdown-total th,
.payroll-breakdown-total td {
  border-top: 1px solid var(--border-light);
  font-weight: 700;
}

.payroll-breakdown-net th,
.payroll-breakdown-net td {
  color: var(--brand-forest-dark);
  font-weight: 800;
}

.payroll-muted-row {
  color: var(--text-muted-green);
}

.payroll-details-actions {
  border-top: 1px solid var(--border-light);
  margin-top: 1.25rem;
  padding-top: 1.25rem;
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
  .payroll-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 420px) {
  .payroll-summary-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
