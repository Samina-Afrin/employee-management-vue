<template>
  <section class="container-fluid pt-3 loan-page">
    <div class="page-header"><div><h1 class="page-title">Loan Details</h1><p class="page-subtitle">View your loan application and decision information.</p></div></div>
    <nav class="loan-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link><i class="bi bi-chevron-right"></i>
      <router-link :to="{ name: 'loan-list' }">Loans</router-link><i class="bi bi-chevron-right"></i><span>Details</span>
    </nav>

    <section v-if="isLoading" class="card loan-state-card"><div class="loan-state"><span class="spinner-border text-success"></span><h2>Loading loan details</h2></div></section>
    <section v-else-if="errorMessage" class="card loan-state-card" role="alert">
      <div class="loan-state"><i class="bi bi-exclamation-circle loan-state-icon"></i><h2>Unable to load loan details</h2><p>{{ errorMessage }}</p><router-link class="btn loan-secondary-button" :to="{ name: 'loan-list' }">Back to Loans</router-link></div>
    </section>

    <section v-else-if="loan" class="card loan-details-card">
      <div class="loan-details-header">
        <div><h2>{{ loan.loan_type_label }} Loan</h2><span>Applied {{ displayLoanDate(loan.created_at) }}</span></div>
        <span :class="['badge-table', loanStatusClass(loan.status)]">{{ loan.status_label }}</span>
      </div>
      <div class="loan-details-section">
        <h3>Loan Information</h3>
        <dl class="loan-details-grid">
          <div class="loan-detail"><dt>Employee</dt><dd>{{ loan.employee?.name || '—' }}</dd></div>
          <div class="loan-detail"><dt>Loan Type</dt><dd>{{ loan.loan_type_label }}</dd></div>
          <div class="loan-detail"><dt>Amount</dt><dd>{{ displayLoanAmount(loan.amount) }}</dd></div>
          <div class="loan-detail"><dt>Loan Date</dt><dd>{{ displayLoanDate(loan.loan_date) }}</dd></div>
          <div class="loan-detail"><dt>Month</dt><dd>{{ displayLoanMonth(loan.month, loan.year) }}</dd></div>
          <div class="loan-detail"><dt>Status</dt><dd>{{ loan.status_label }}</dd></div>
          <div class="loan-detail loan-detail-wide"><dt>Purpose</dt><dd>{{ loan.purpose || '—' }}</dd></div>
          <div class="loan-detail loan-detail-wide"><dt>Remarks</dt><dd>{{ loan.remarks || '—' }}</dd></div>
          <div v-if="loan.lender_name" class="loan-detail"><dt>Lender</dt><dd>{{ loan.lender_name }}</dd></div>
          <div v-if="loan.total_installments" class="loan-detail"><dt>Total Installments</dt><dd>{{ loan.total_installments }}</dd></div>
          <div v-if="loan.emi_amount" class="loan-detail"><dt>EMI Amount</dt><dd>{{ displayLoanAmount(loan.emi_amount) }}</dd></div>
        </dl>
      </div>

      <div v-if="capabilities?.manage && loan.status === 'pending'" class="loan-details-section">
        <h3>Admin Decision</h3>
        <label class="form-label-custom" for="reject-remarks">Remarks (rejection)</label>
        <textarea id="reject-remarks" v-model.trim="decisionRemarks" class="form-control-custom" maxlength="1000" rows="3"></textarea>
        <div class="loan-details-actions">
          <button class="btn loan-reject-button" type="button" :disabled="isDeciding" @click="reject">Reject</button>
          <button class="btn loan-primary-button" type="button" :disabled="isDeciding" @click="approve">Approve</button>
        </div>
      </div>
      <div v-else class="loan-details-actions">
        <router-link class="btn loan-secondary-button" :to="{ name: 'loan-list' }">Back to Loans</router-link>
      </div>
    </section>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  approveLoan,
  displayLoanAmount,
  displayLoanDate,
  displayLoanMonth,
  getLoanCapabilities,
  getMyLoanById,
  loanErrorMessage,
  loanStatusClass,
  rejectLoan
} from '../../services/loanService'

const route = useRoute()
const loan = ref(null)
const capabilities = ref(null)
const isLoading = ref(true)
const isDeciding = ref(false)
const errorMessage = ref('')
const decisionRemarks = ref('')

async function loadLoan() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [record, caps] = await Promise.all([
      getMyLoanById(route.params.id),
      getLoanCapabilities()
    ])
    loan.value = record
    capabilities.value = caps
  } catch (error) {
    errorMessage.value = loanErrorMessage(error, 'Loan details could not be loaded.')
  } finally {
    isLoading.value = false
  }
}

async function approve() {
  isDeciding.value = true
  try { loan.value = await approveLoan(route.params.id) } catch (error) { errorMessage.value = loanErrorMessage(error, 'Loan could not be approved.') } finally { isDeciding.value = false }
}

async function reject() {
  isDeciding.value = true
  try { loan.value = await rejectLoan(route.params.id, decisionRemarks.value) } catch (error) { errorMessage.value = loanErrorMessage(error, 'Loan could not be rejected.') } finally { isDeciding.value = false }
}

onMounted(loadLoan)
</script>

<style scoped>
.loan-page { padding-bottom: 2rem; }
.loan-primary-button, .loan-secondary-button, .loan-reject-button { border-radius: var(--radius-md); font-weight: 700; padding: .65rem 1rem; }
.loan-primary-button { background: var(--brand-forest-medium); border: 1px solid var(--brand-forest-medium); color: #fff; }
.loan-secondary-button { background: var(--card-background); border: 1px solid var(--border-light); color: var(--brand-forest-medium); }
.loan-reject-button { background: #fff; border: 1px solid #b54747; color: #b54747; }
.loan-breadcrumb { align-items: center; display: flex; gap: .65rem; margin: -1rem 0 1.25rem; color: var(--text-muted-green); }
.loan-breadcrumb a { color: var(--brand-forest-medium); text-decoration: none; }
.loan-details-card { padding: 1.5rem; }
.loan-details-header { align-items: center; display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-light); padding-bottom: 1rem; }
.loan-details-header h2 { font-size: 1.25rem; margin: 0; }
.loan-details-section { margin-top: 1.25rem; }
.loan-details-section h3 { font-size: 1rem; }
.loan-details-grid { display: grid; gap: 1rem; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; }
.loan-detail { border: 1px solid var(--border-light); border-radius: var(--radius-md); padding: .85rem; }
.loan-detail dt { color: var(--text-muted-green); font-size: .78rem; }
.loan-detail dd { margin: .25rem 0 0; }
.loan-detail-wide { grid-column: span 2; }
.loan-details-actions { display: flex; justify-content: flex-end; gap: .75rem; margin-top: 1rem; }
.loan-state-card { min-height: 300px; }
.loan-state { color: var(--text-muted-green); padding: 3rem 1rem; text-align: center; }
.loan-state h2 { color: var(--text-main); font-size: 1.05rem; }
.loan-state-icon { color: #b54747; font-size: 2rem; }
@media (max-width: 768px) { .loan-details-grid { grid-template-columns: 1fr; } .loan-detail-wide { grid-column: span 1; } }
</style>
