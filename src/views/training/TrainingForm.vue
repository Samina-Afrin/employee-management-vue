<template>
  <section class="container-fluid pt-3 training-page">
    <div class="page-header"><div><h1 class="page-title">Edit Training</h1><p class="page-subtitle">Maintain training information for the authenticated employee.</p></div></div>
    <nav class="training-breadcrumb"><router-link to="/">Dashboard</router-link><i class="bi bi-chevron-right"></i><router-link :to="{ name: 'training-list' }">Training</router-link><i class="bi bi-chevron-right"></i><span>Edit</span></nav>
    <section v-if="isLoading" class="card training-state-card"><div class="training-state"><span class="spinner-border text-success"></span><h2>Loading training form</h2></div></section>
    <form v-else class="card training-form-card" novalidate @submit.prevent="submitForm">
      <div v-if="formError" class="alert alert-danger">{{ formError }}</div>
      <div class="row g-4">
        <div class="col-md-6"><label class="form-label-custom" for="training-title">Title *</label><input id="training-title" v-model.trim="form.training_title" class="form-control-custom" maxlength="150" required></div>
        <div class="col-md-6"><label class="form-label-custom" for="training-type">Type *</label><input id="training-type" v-model.trim="form.training_type" class="form-control-custom" maxlength="50" required></div>
        <div class="col-md-6"><label class="form-label-custom" for="training-institute">Institute</label><input id="training-institute" v-model.trim="form.institute_name" class="form-control-custom" maxlength="150"></div>
        <div class="col-md-6"><label class="form-label-custom" for="training-country">Country</label><input id="training-country" v-model.trim="form.country" class="form-control-custom" maxlength="50"></div>
        <div class="col-md-4"><label class="form-label-custom" for="training-start">Start Date *</label><input id="training-start" v-model="form.start_date" class="form-control-custom" type="date" required></div>
        <div class="col-md-4"><label class="form-label-custom" for="training-end">End Date</label><input id="training-end" v-model="form.end_date" class="form-control-custom" type="date" :min="form.start_date || undefined"></div>
        <div class="col-md-4"><label class="form-label-custom" for="training-status">Status *</label><select id="training-status" v-model="form.status" class="form-select-custom" required><option value="">Select status</option><option value="1">Ongoing</option><option value="2">Completed</option><option value="3">Cancelled</option></select></div>
        <div class="col-md-6"><label class="form-label-custom" for="training-duration">Duration (Hours)</label><input id="training-duration" v-model="form.duration_hours" class="form-control-custom" type="number" min="0"></div>
        <div class="col-md-6"><label class="form-label-custom" for="training-cost">Cost</label><input id="training-cost" v-model="form.cost" class="form-control-custom" type="number" min="0" step="0.01"></div>
        <div class="col-12"><label class="form-label-custom" for="training-remarks">Remarks</label><textarea id="training-remarks" v-model.trim="form.remarks" class="form-control-custom" rows="4"></textarea></div>
      </div>
      <div class="training-form-actions"><router-link class="btn training-secondary-button" :to="{ name: 'training-list' }">Cancel</router-link><button class="btn training-primary-button" type="submit" :disabled="isSaving">{{ isSaving ? 'Saving…' : 'Save Training' }}</button></div>
    </form>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMyTrainingById, getTrainingCapabilities, trainingErrorMessage, updateTraining } from '../../services/trainingService'
const route = useRoute()
const router = useRouter()
const isLoading = ref(true)
const isSaving = ref(false)
const formError = ref('')
const form = reactive({ training_title: '', training_type: '', institute_name: '', country: 'Bangladesh', start_date: '', end_date: '', duration_hours: '', cost: '', status: '1', remarks: '' })

async function loadForm() {
  isLoading.value = true
  formError.value = ''
  try {
    const capabilities = await getTrainingCapabilities()
    if (!capabilities.manage) { formError.value = 'You do not have permission to manage training records.'; return }
    const training = await getMyTrainingById(route.params.id)
    Object.assign(form, { training_title: training.training_title || '', training_type: training.training_type || '', institute_name: training.institute_name || '', country: training.country || '', start_date: training.start_date || '', end_date: training.end_date || '', duration_hours: training.duration_hours ?? '', cost: training.cost ?? '', status: String(training.status), remarks: training.remarks || '' })
  } catch (error) { formError.value = trainingErrorMessage(error, 'Training form could not be loaded.') }
  finally { isLoading.value = false }
}

async function submitForm() {
  isSaving.value = true
  formError.value = ''
  try {
    const payload = { ...form, duration_hours: form.duration_hours === '' ? null : Number(form.duration_hours), cost: form.cost === '' ? null : Number(form.cost), status: Number(form.status), end_date: form.end_date || null }
    await updateTraining(route.params.id, payload)
    router.push({ name: 'training-list', query: { saved: '1' } })
  } catch (error) { formError.value = trainingErrorMessage(error, 'Training record could not be saved.') }
  finally { isSaving.value = false }
}
onMounted(loadForm)
</script>

<style scoped>
.training-page{padding-bottom:2rem}.training-primary-button,.training-secondary-button{border-radius:var(--radius-md);font-weight:700;padding:.65rem 1rem}.training-primary-button{background:var(--brand-forest-medium);border:1px solid var(--brand-forest-medium);color:#fff}.training-secondary-button{background:var(--card-background);border:1px solid var(--border-light);color:var(--brand-forest-medium)}.training-breadcrumb{align-items:center;display:flex;gap:.65rem;margin:-1rem 0 1.25rem;color:var(--text-muted-green)}.training-breadcrumb a{color:var(--brand-forest-medium);text-decoration:none}.training-form-card{padding:1.5rem}.training-form-actions{display:flex;justify-content:flex-end;gap:.75rem;margin-top:1.5rem}.training-state-card{min-height:300px}.training-state{color:var(--text-muted-green);padding:3rem 1rem;text-align:center}.training-state h2{color:var(--text-main);font-size:1.05rem}
</style>
