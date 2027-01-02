import http from './http'

export async function getTrainingCapabilities() {
  const { data } = await http.get('/api/trainings/capabilities')
  return data?.data
}

export async function getMyTrainingList(params = {}) {
  const { data } = await http.get('/api/my-trainings', { params })
  return data
}

export async function getMyTrainingById(id) {
  const { data } = await http.get(`/api/my-trainings/${encodeURIComponent(id)}`)
  return data?.data
}

export async function updateTraining(id, payload) {
  const { data } = await http.put(`/api/my-trainings/${encodeURIComponent(id)}`, payload)
  return data?.data
}

export async function deleteTraining(id) {
  await http.delete(`/api/my-trainings/${encodeURIComponent(id)}`)
}

export function trainingErrorMessage(error, fallback) {
  const status = error.response?.status
  const serverMessage = error.response?.data?.message
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to manage training records.'
  if (status === 404) return 'The training record or employee profile could not be found.'
  if (status === 419) return 'Your session or CSRF token has expired. Refresh the page and try again.'
  if (status === 422) return serverMessage || 'Please correct the highlighted fields and try again.'
  if (status >= 500) return 'The server could not complete the request. Please try again later.'
  if (!error.response) return 'Unable to reach the server. Check your connection and try again.'
  return serverMessage || fallback
}

export function displayTrainingDate(value) {
  if (!value) return '—'
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC'
  }).format(date)
}

export function displayTrainingCost(value) {
  const cost = Number(value)
  return Number.isFinite(cost)
    ? new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cost)
    : '—'
}

export function trainingStatusClass(status) {
  return { 1: 'pending', 2: 'success', 3: 'failed' }[Number(status)] || 'pending'
}
