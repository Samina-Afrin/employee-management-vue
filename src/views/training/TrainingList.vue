<template>
  <section class="container-fluid pt-3 training-page">
    <div class="page-header">
      <div><h1 class="page-title">Training</h1><p class="page-subtitle">View training records for your employee account.</p></div>
    </div>
    <nav class="training-breadcrumb"><router-link to="/">Dashboard</router-link><i class="bi bi-chevron-right"></i><span>Training</span></nav>

    <div v-if="successMessage" class="alert alert-success">{{ successMessage }}</div>

    <section v-if="isLoading" class="card training-state-card"><div class="training-state"><span class="spinner-border text-success"></span><h2>Loading training records</h2></div></section>
    <section v-else-if="errorMessage" class="card training-state-card" role="alert"><div class="training-state"><i class="bi bi-exclamation-circle training-state-icon"></i><h2>Unable to load training records</h2><p>{{ errorMessage }}</p><button class="btn training-primary-button" @click="loadTrainings">Retry</button></div></section>

    <section v-else class="card training-list-card">
      <form class="training-filters" @submit.prevent="applyFilters">
        <div class="training-filter-field"><label class="form-label-custom" for="training-search">Search</label><input id="training-search" v-model="filters.search" class="form-control-custom" maxlength="255"></div>
        <div class="training-filter-field"><label class="form-label-custom" for="training-status">Status</label><select id="training-status" v-model="filters.status" class="form-select-custom"><option value="">All statuses</option><option value="1">Ongoing</option><option value="2">Completed</option><option value="3">Cancelled</option></select></div>
        <div class="training-filter-actions"><button class="btn training-primary-button" type="submit">Apply</button><button class="btn training-secondary-button" type="button" @click="clearFilters">Clear</button></div>
      </form>
      <div class="training-table-scroll">
        <table class="table-custom training-table">
          <thead><tr><th>Employee</th><th>Title</th><th>Type</th><th>Institute</th><th>Country</th><th>Start Date</th><th>End Date</th><th>Duration</th><th>Cost</th><th>Status</th><th>Remarks</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="training in trainings" :key="training.id">
              <td><strong>{{ training.employee?.name || '—' }}</strong><small v-if="training.employee?.employee_code" class="table-user-sub d-block">{{ training.employee.employee_code }}</small></td>
              <td>{{ training.training_title }}</td><td>{{ training.training_type }}</td><td>{{ training.institute_name || '—' }}</td><td>{{ training.country || '—' }}</td>
              <td>{{ displayTrainingDate(training.start_date) }}</td><td>{{ displayTrainingDate(training.end_date) }}</td>
              <td>{{ training.duration_hours === null ? '—' : `${training.duration_hours} hrs` }}</td><td>{{ displayTrainingCost(training.cost) }}</td>
              <td><span :class="['badge-table', trainingStatusClass(training.status)]">{{ training.status_label }}</span></td><td>{{ training.remarks || '—' }}</td>
              <td><router-link class="btn training-icon-button" :to="{ name: 'training-details', params: { id: training.id } }" :aria-label="`View ${training.training_title} details`"><i class="bi bi-eye"></i></router-link></td>
            </tr>
            <tr v-if="trainings.length === 0"><td colspan="12"><div class="training-empty-state"><i class="bi bi-mortarboard empty-state-icon"></i><h2>No training records found</h2></div></td></tr>
          </tbody>
        </table>
      </div>
      <div class="table-footer-control">
        <span class="table-pagination-info">Showing {{ firstItem }}–{{ lastItem }} of {{ pagination.total }} records</span>
        <nav aria-label="Training pages"><ul class="pagination mb-0"><li class="page-item" :class="{ disabled: pagination.currentPage <= 1 }"><button class="page-link" :disabled="pagination.currentPage <= 1" @click="loadTrainings(pagination.currentPage - 1)">Previous</button></li><li class="page-item active"><span class="page-link">{{ pagination.currentPage }} / {{ pagination.lastPage }}</span></li><li class="page-item" :class="{ disabled: pagination.currentPage >= pagination.lastPage }"><button class="page-link" :disabled="pagination.currentPage >= pagination.lastPage" @click="loadTrainings(pagination.currentPage + 1)">Next</button></li></ul></nav>
      </div>
    </section>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { displayTrainingCost, displayTrainingDate, getMyTrainingList, trainingErrorMessage, trainingStatusClass } from '../../services/trainingService'

const route = useRoute()
const router = useRouter()
const trainings = ref([])
const isLoading = ref(true)
const errorMessage = ref('')
const successMessage = ref('')
const filters = reactive({ search: '', status: '' })
const pagination = reactive({ currentPage: 1, lastPage: 1, perPage: 15, total: 0 })
const firstItem = computed(() => pagination.total ? (pagination.currentPage - 1) * pagination.perPage + 1 : 0)
const lastItem = computed(() => Math.min(pagination.currentPage * pagination.perPage, pagination.total))

async function loadTrainings(page = 1) {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const response = await getMyTrainingList({ page, per_page: pagination.perPage, search: filters.search || undefined, status: filters.status || undefined })
    trainings.value = response?.data || []
    pagination.currentPage = response?.meta?.current_page || page
    pagination.lastPage = response?.meta?.last_page || 1
    pagination.perPage = response?.meta?.per_page || 15
    pagination.total = response?.meta?.total || 0
  } catch (error) {
    errorMessage.value = trainingErrorMessage(error, 'Training records could not be loaded.')
  } finally { isLoading.value = false }
}
function applyFilters() { loadTrainings(1) }
function clearFilters() { filters.search = ''; filters.status = ''; loadTrainings(1) }

onMounted(() => {
  if (route.query.saved === '1') { successMessage.value = 'Training record saved successfully.'; router.replace({ name: 'training-list' }) }
  loadTrainings()
})
</script>

<style scoped>
.training-page{padding-bottom:2rem}.training-primary-button,.training-secondary-button{border-radius:var(--radius-md);font-weight:700;padding:.65rem 1rem}.training-primary-button{background:var(--brand-forest-medium);border:1px solid var(--brand-forest-medium);color:#fff}.training-primary-button:hover{background:var(--brand-forest-dark);color:#fff}.training-secondary-button{background:var(--card-background);border:1px solid var(--border-light);color:var(--brand-forest-medium)}.training-breadcrumb{align-items:center;display:flex;gap:.65rem;margin:-1rem 0 1.25rem;color:var(--text-muted-green)}.training-breadcrumb a{color:var(--brand-forest-medium);text-decoration:none}.training-list-card{padding:0}.training-filters{align-items:end;display:flex;flex-wrap:wrap;gap:1rem;padding:1.5rem}.training-filter-field{flex:1 1 180px;min-width:150px}.training-filter-actions{display:flex;gap:.5rem}.training-table-scroll{overflow-x:auto}.training-table{min-width:1250px}.training-icon-button{align-items:center;border:1px solid var(--border-light);border-radius:var(--radius-md);color:var(--brand-forest-medium);display:inline-flex;height:34px;justify-content:center;width:34px}.training-empty-state,.training-state{color:var(--text-muted-green);padding:3rem 1rem;text-align:center}.training-empty-state h2,.training-state h2{color:var(--text-main);font-size:1.05rem}.training-state-card{min-height:300px}.training-state-icon{color:#b54747;font-size:2rem}
</style>
