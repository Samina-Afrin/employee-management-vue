<template>
  <section class="container-fluid pt-3 loan-page">
    <div class="page-header"><div><h1 class="page-title">Apply Loan</h1><p class="page-subtitle">Submit a loan application for your employee account.</p></div></div>
    <nav class="loan-breadcrumb" aria-label="Breadcrumb">
      <router-link to="/">Dashboard</router-link><i class="bi bi-chevron-right"></i>
      <router-link :to="{ name: 'loan-list' }">Loans</router-link><i class="bi bi-chevron-right"></i><span>Apply</span>
    </nav>

    <form class="card loan-form-card" novalidate @submit.prevent="submitForm">
      <div v-if="formError" class="alert alert-danger">{{ formError }}</div>
      <div class="row g-4">
        <div class="col-md-6">
          <label class="form-label-custom" for="loan-type">Loan Type *</label>
          <select id="loan-type" v-model="form.loan_type" class="form-select-custom" required>
            <option value="">Select loan type</option><option value="short_term">Short Term</option><option value="long_term">Long Term</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label-custom" for="amount">Amount *</label>
          <input id="amount" v-model.number="form.amount" class="form-control-custom" type="number" min="0.01" step="0.01" required>
        </div>
        <div class="col-md-6">
          <label class="form-label-custom" for="loan-date">Loan Date *</label>
          <input id="loan-date" v-model="form.loan_date" class="form-control-custom" type="date" required>
        </div>
        <div class="col-md-6">
          <label class="form-label-custom" for="purpose">Purpose</label>
          <input id="purpose" v-model.trim="form.purpose" class="form-control-custom" maxlength="255">
        </div>
        <template v-if="form.loan_type === 'short_term'">
          <div class="col-md-6"><label class="form-label-custom" for="month">Month *</label><select id="month" v-model="form.month" class="form-select-custom"><option value="">Select month</option><option v-for="month in 12" :key="month" :value="String(month)">{{ monthNames[month - 1] }}</option></select></div>
          <div class="col-md-6"><label class="form-label-custom" for="year">Year *</label><input id="year" v-model="form.year" class="form-control-custom" type="number" min="1900" max="9999"></div>
        </template>
        <template v-if="form.loan_type === 'long_term'">
          <div class="col-md-4"><label class="form-label-custom" for="lender">Lender Name *</label><input id="lender" v-model.trim="form.lender_name" class="form-control-custom"></div>
          <div class="col-md-4"><label class="form-label-custom" for="installments">Total Installments *</label><input id="installments" v-model="form.total_installments" class="form-control-custom" type="number" min="1"></div>
          <div class="col-md-4"><label class="form-label-custom" for="emi">EMI Amount</label><input id="emi" v-model="form.emi_amount" class="form-control-custom" type="number" min="0" step="0.01"></div>
        </template>
      </div>
      <div class="loan-form-actions">
        <router-link class="btn loan-secondary-button" :to="{ name: 'loan-list' }">Cancel</router-link>
        <button class="btn loan-primary-button" type="submit" :disabled="isSaving">{{ isSaving ? 'Submitting…' : 'Submit Application' }}</button>
      </div>
    </form>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { applyForLoan, loanErrorMessage } from '../../services/loanService'

const router = useRouter()
const isSaving = ref(false)
const formError = ref('')
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']
const form = reactive({ loan_type: '', amount: '', loan_date: localDate(), purpose: '', lender_name: '', total_installments: '', emi_amount: '', month: '', year: String(new Date().getFullYear()) })

function localDate() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

async function submitForm() {
  formError.value = ''
  isSaving.value = true
  try {
    const payload = { ...form }
    if (payload.loan_type === 'long_term') { payload.month = null; payload.year = null }
    if (payload.loan_type === 'short_term') { payload.lender_name = null; payload.total_installments = null; payload.emi_amount = null }
    await applyForLoan(payload)
    router.push({ name: 'loan-list', query: { applied: '1' } })
  } catch (error) {
    formError.value = loanErrorMessage(error, 'The loan application could not be submitted.')
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
.loan-page { padding-bottom: 2rem; }
.loan-primary-button, .loan-secondary-button { border-radius: var(--radius-md); font-weight: 700; padding: .65rem 1rem; }
.loan-primary-button { background: var(--brand-forest-medium); border: 1px solid var(--brand-forest-medium); color: #fff; }
.loan-secondary-button { background: var(--card-background); border: 1px solid var(--border-light); color: var(--brand-forest-medium); }
.loan-breadcrumb { align-items: center; display: flex; gap: .65rem; margin: -1rem 0 1.25rem; color: var(--text-muted-green); }
.loan-breadcrumb a { color: var(--brand-forest-medium); text-decoration: none; }
.loan-form-card { padding: 1.5rem; }
.loan-form-actions { display: flex; justify-content: flex-end; gap: .75rem; margin-top: 1.5rem; }
</style>
