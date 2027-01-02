<template>
  <section class="container-fluid pt-3 training-page">
    <div class="page-header"><div><h1 class="page-title">Training Details</h1><p class="page-subtitle">View training information and remarks.</p></div></div>
    <nav class="training-breadcrumb"><router-link to="/">Dashboard</router-link><i class="bi bi-chevron-right"></i><router-link :to="{ name: 'training-list' }">Training</router-link><i class="bi bi-chevron-right"></i><span>Details</span></nav>
    <section v-if="isLoading" class="card training-state-card"><div class="training-state"><span class="spinner-border text-success"></span><h2>Loading training details</h2></div></section>
    <section v-else-if="errorMessage" class="card training-state-card" role="alert"><div class="training-state"><i class="bi bi-exclamation-circle training-state-icon"></i><h2>Unable to load training details</h2><p>{{ errorMessage }}</p><router-link class="btn training-secondary-button" :to="{ name: 'training-list' }">Back to Training</router-link></div></section>
    <section v-else-if="training" class="card training-details-card">
      <div class="training-details-header"><div><h2>{{ training.training_title }}</h2><span>{{ training.training_type }}</span></div><span :class="['badge-table', trainingStatusClass(training.status)]">{{ training.status_label }}</span></div>
      <dl class="training-details-grid">
        <div class="training-detail"><dt>Employee</dt><dd>{{ training.employee?.name || '—' }}</dd></div>
        <div class="training-detail"><dt>Title</dt><dd>{{ training.training_title }}</dd></div>
        <div class="training-detail"><dt>Type</dt><dd>{{ training.training_type }}</dd></div>
        <div class="training-detail"><dt>Institute</dt><dd>{{ training.institute_name || '—' }}</dd></div>
        <div class="training-detail"><dt>Country</dt><dd>{{ training.country || '—' }}</dd></div>
        <div class="training-detail"><dt>Start Date</dt><dd>{{ displayTrainingDate(training.start_date) }}</dd></div>
        <div class="training-detail"><dt>End Date</dt><dd>{{ displayTrainingDate(training.end_date) }}</dd></div>
        <div class="training-detail"><dt>Duration</dt><dd>{{ training.duration_hours === null ? '—' : `${training.duration_hours} hours` }}</dd></div>
        <div class="training-detail"><dt>Cost</dt><dd>{{ displayTrainingCost(training.cost) }}</dd></div>
        <div class="training-detail"><dt>Status</dt><dd>{{ training.status_label }}</dd></div>
        <div class="training-detail training-detail-wide"><dt>Remarks</dt><dd>{{ training.remarks || '—' }}</dd></div>
      </dl>
      <div class="training-details-actions">
        <router-link class="btn training-secondary-button" :to="{ name: 'training-list' }"><i class="bi bi-arrow-left me-2"></i>Back</router-link>
        <router-link v-if="capabilities?.manage" class="btn training-primary-button" :to="{ name: 'training-edit', params: { id: training.id } }">Edit</router-link>
        <button v-if="capabilities?.manage" class="btn training-delete-button" type="button" :disabled="isDeleting" @click="removeTraining">Delete</button>
      </div>
    </section>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { deleteTraining, displayTrainingCost, displayTrainingDate, getMyTrainingById, getTrainingCapabilities, trainingErrorMessage, trainingStatusClass } from '../../services/trainingService'
const route = useRoute()
const router = useRouter()
const training = ref(null)
const capabilities = ref(null)
const isLoading = ref(true)
const isDeleting = ref(false)
const errorMessage = ref('')

async function loadTraining() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [record, caps] = await Promise.all([getMyTrainingById(route.params.id), getTrainingCapabilities()])
    training.value = record
    capabilities.value = caps
  } catch (error) { errorMessage.value = trainingErrorMessage(error, 'Training details could not be loaded.') }
  finally { isLoading.value = false }
}
async function removeTraining() {
  if (!window.confirm('Delete this training record?')) return
  isDeleting.value = true
  try { await deleteTraining(route.params.id); router.push({ name: 'training-list' }) } catch (error) { errorMessage.value = trainingErrorMessage(error, 'Training record could not be deleted.') } finally { isDeleting.value = false }
}
onMounted(loadTraining)
</script>

<style scoped>
.training-page{padding-bottom:2rem}.training-primary-button,.training-secondary-button,.training-delete-button{border-radius:var(--radius-md);font-weight:700;padding:.65rem 1rem}.training-primary-button{background:var(--brand-forest-medium);border:1px solid var(--brand-forest-medium);color:#fff}.training-secondary-button{background:var(--card-background);border:1px solid var(--border-light);color:var(--brand-forest-medium)}.training-delete-button{background:#fff;border:1px solid #b54747;color:#b54747}.training-breadcrumb{align-items:center;display:flex;gap:.65rem;margin:-1rem 0 1.25rem;color:var(--text-muted-green)}.training-breadcrumb a{color:var(--brand-forest-medium);text-decoration:none}.training-details-card{padding:1.5rem}.training-details-header{align-items:center;border-bottom:1px solid var(--border-light);display:flex;justify-content:space-between;padding-bottom:1rem}.training-details-header h2{font-size:1.25rem;margin:0}.training-details-grid{display:grid;gap:1rem;grid-template-columns:repeat(3,minmax(0,1fr));margin:1.25rem 0 0}.training-detail{border:1px solid var(--border-light);border-radius:var(--radius-md);padding:.85rem}.training-detail dt{color:var(--text-muted-green);font-size:.78rem}.training-detail dd{margin:.25rem 0 0}.training-detail-wide{grid-column:span 2}.training-details-actions{display:flex;justify-content:flex-end;gap:.75rem;margin-top:1.25rem}.training-state-card{min-height:300px}.training-state{color:var(--text-muted-green);padding:3rem 1rem;text-align:center}.training-state h2{color:var(--text-main);font-size:1.05rem}.training-state-icon{color:#b54747;font-size:2rem}@media(max-width:768px){.training-details-grid{grid-template-columns:1fr}.training-detail-wide{grid-column:span 1}}
</style>
