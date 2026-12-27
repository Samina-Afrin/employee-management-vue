<template>
  <section class="container-fluid pt-3 payroll-page">
    <div class="page-header payroll-nonprint">
      <div>
        <h1 class="page-title">Payslip</h1>
        <p class="page-subtitle">View or print your payroll statement.</p>
      </div>
      <button class="btn payroll-primary-button" type="button" :disabled="!payroll" @click="printPayslip">
        <i class="bi bi-printer me-2" aria-hidden="true"></i>
        Print / Save as PDF
      </button>
    </div>

    <nav class="payroll-breadcrumb payroll-nonprint" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <router-link :to="{ name: 'payroll-list' }">Payroll</router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <router-link
        v-if="payroll"
        :to="{ name: 'payroll-details', params: { id: payroll.id } }"
      >
        Details
      </router-link>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
      <span aria-current="page">Payslip</span>
    </nav>

    <section v-if="isLoading" class="card payroll-state-card payroll-nonprint" role="status">
      <div class="payroll-state">
        <span class="spinner-border text-success" aria-hidden="true"></span>
        <h2>Loading payslip</h2>
        <p>Please wait while your payroll data is retrieved.</p>
      </div>
    </section>

    <section v-else-if="errorMessage" class="card payroll-state-card payroll-nonprint" role="alert">
      <div class="payroll-state">
        <div class="payroll-state-icon" aria-hidden="true">
          <i class="bi bi-exclamation-circle"></i>
        </div>
        <h2>{{ notFound ? 'Payroll record not found' : 'Unable to load payslip' }}</h2>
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

    <section v-else-if="payroll" class="card payroll-payslip-card payroll-payslip-print-area">
      <header class="payroll-payslip-header">
        <div class="payroll-payslip-mark" aria-hidden="true">
          <i class="bi bi-cash-stack"></i>
        </div>
        <h2>Payroll Payslip</h2>
        <p>{{ displayPayrollPeriod(payroll.month, payroll.year) }}</p>
        <span :class="['badge-table', payrollStatusClass(payroll.status)]">
          {{ payrollStatusLabel(payroll.status) }}
        </span>
      </header>

      <section class="payroll-payslip-employee">
        <h3>Employee</h3>
        <dl class="payroll-payslip-meta">
          <div>
            <dt>Name</dt>
            <dd>{{ payroll.employee?.name || '—' }}</dd>
          </div>
          <div>
            <dt>Employee code</dt>
            <dd>{{ payroll.employee?.employee_code || '—' }}</dd>
          </div>
          <div>
            <dt>Department</dt>
            <dd>{{ payroll.employee?.department || '—' }}</dd>
          </div>
          <div>
            <dt>Designation</dt>
            <dd>{{ payroll.employee?.designation || '—' }}</dd>
          </div>
          <div>
            <dt>Joining date</dt>
            <dd>{{ displayPayrollDate(payroll.employee?.joining_date) }}</dd>
          </div>
          <div>
            <dt>Payment date</dt>
            <dd>{{ displayPayrollDate(payroll.payment_date) }}</dd>
          </div>
        </dl>
      </section>

      <section class="payroll-payslip-section">
        <h3>Earnings</h3>
        <table class="table-custom payroll-payslip-table">
          <tbody>
            <tr>
              <th scope="row">Basic salary</th>
              <td>{{ displayPayrollAmount(payroll.basic_salary) }}</td>
            </tr>
            <tr v-for="(detail, index) in allowances" :key="`allowance-${index}`">
              <th scope="row">{{ detail.title }}</th>
              <td>{{ displayPayrollAmount(detail.amount) }}</td>
            </tr>
            <tr class="payroll-payslip-total">
              <th scope="row">Gross salary</th>
              <td>{{ displayPayrollAmount(payroll.gross_salary) }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="payroll-payslip-section">
        <h3>Deductions</h3>
        <table class="table-custom payroll-payslip-table">
          <tbody>
            <tr v-for="(detail, index) in deductions" :key="`deduction-${index}`">
              <th scope="row">{{ detail.title }}</th>
              <td>{{ displayPayrollAmount(detail.amount) }}</td>
            </tr>
            <tr v-if="deductions.length === 0">
              <td colspan="2" class="payroll-muted-row">No deductions</td>
            </tr>
            <tr class="payroll-payslip-total">
              <th scope="row">Total deductions</th>
              <td>{{ displayPayrollAmount(payroll.total_deduction) }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <div class="payroll-payslip-net">
        <span>Net salary</span>
        <strong>{{ displayPayrollAmount(payroll.net_salary) }}</strong>
      </div>

      <div class="payroll-nonprint payroll-payslip-actions">
        <router-link
          class="btn payroll-secondary-button"
          :to="{ name: 'payroll-details', params: { id: payroll.id } }"
        >
          <i class="bi bi-arrow-left me-2" aria-hidden="true"></i>
          Payroll Details
        </router-link>
      </div>
    </section>
  </section>
</template>

<script>
export default {
  name: 'PayrollPayslip'
}
</script>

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

function printPayslip() {
  window.print()
}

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
    errorMessage.value = payrollErrorMessage(error, 'Payslip could not be loaded.')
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

.payroll-payslip-card {
  margin: 0 auto;
  max-width: 900px;
}

.payroll-payslip-header {
  align-items: center;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  flex-direction: column;
  margin-bottom: 1.5rem;
  padding-bottom: 1.25rem;
  text-align: center;
}

.payroll-payslip-mark {
  align-items: center;
  background: var(--brand-lime-translucent);
  border-radius: 50%;
  color: var(--brand-forest-medium);
  display: flex;
  font-size: 1.5rem;
  height: 54px;
  justify-content: center;
  margin-bottom: 0.75rem;
  width: 54px;
}

.payroll-payslip-header h2 {
  color: var(--text-main);
  font-size: 1.25rem;
  margin: 0 0 0.35rem;
}

.payroll-payslip-header p {
  color: var(--text-muted-green);
  margin: 0 0 0.75rem;
}

.payroll-payslip-employee h3,
.payroll-payslip-section h3 {
  color: var(--brand-forest-dark);
  font-size: 1rem;
  margin: 0 0 0.9rem;
}

.payroll-payslip-meta {
  display: grid;
  gap: 1rem 1.5rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0 0 1.5rem;
}

.payroll-payslip-meta > div {
  border-bottom: 1px solid var(--border-light);
  min-width: 0;
  padding-bottom: 0.7rem;
}

.payroll-payslip-meta dt {
  color: var(--text-muted-green);
  font-size: 0.78rem;
  font-weight: 700;
}

.payroll-payslip-meta dd {
  color: var(--text-main);
  font-weight: 700;
  margin: 0.25rem 0 0;
  overflow-wrap: anywhere;
}

.payroll-payslip-section + .payroll-payslip-section {
  margin-top: 1.25rem;
}

.payroll-payslip-table {
  margin: 0;
}

.payroll-payslip-table th,
.payroll-payslip-table td {
  border-bottom: 1px solid var(--border-light);
  padding: 0.65rem 0;
}

.payroll-payslip-table td {
  color: var(--text-main);
  text-align: right;
  white-space: nowrap;
}

.payroll-payslip-total th,
.payroll-payslip-total td {
  border-top: 1px solid var(--border-light);
  font-weight: 700;
}

.payroll-muted-row {
  color: var(--text-muted-green);
}

.payroll-payslip-net {
  align-items: center;
  background: var(--brand-lime-translucent);
  border-radius: var(--radius-md);
  color: var(--brand-forest-dark);
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: space-between;
  margin-top: 1.5rem;
  padding: 1rem;
}

.payroll-payslip-net span {
  font-weight: 700;
}

.payroll-payslip-net strong {
  font-size: 1.15rem;
}

.payroll-payslip-actions {
  border-top: 1px solid var(--border-light);
  margin-top: 1.5rem;
  padding-top: 1rem;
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

@media (max-width: 575.98px) {
  .payroll-payslip-meta {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media print {
  :global(body *) {
    visibility: hidden !important;
  }

  .payroll-payslip-print-area,
  .payroll-payslip-print-area * {
    visibility: visible !important;
  }

  .payroll-payslip-print-area {
    border: 0;
    left: 0;
    max-width: none;
    position: absolute;
    top: 0;
    width: 100%;
  }
}
</style>
