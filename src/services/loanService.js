import http from './http'

export async function getLoanCapabilities() {
  const { data } = await http.get('/api/loans/capabilities')
  return data?.data
}

export async function getMyLoanList(params = {}) {
  const { data } = await http.get('/api/my-loans', { params })
  return data
}

export async function getMyLoanById(id) {
  const { data } = await http.get(`/api/my-loans/${encodeURIComponent(id)}`)
  return data?.data
}

export async function applyForLoan(payload) {
  const { data } = await http.post('/api/my-loans', payload)
  return data?.data
}

export async function approveLoan(id) {
  const { data } = await http.post(`/api/my-loans/${encodeURIComponent(id)}/approve`)
  return data?.data
}

export async function rejectLoan(id, remarks = '') {
  const { data } = await http.post(
    `/api/my-loans/${encodeURIComponent(id)}/reject`,
    { remarks }
  )
  return data?.data
}

export function loanErrorMessage(error, fallback) {
  const status = error.response?.status
  const serverMessage = error.response?.data?.message

  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to access this loan feature.'
  if (status === 404) return 'The loan record or employee profile could not be found.'
  if (status === 419) return 'Your session or CSRF token has expired. Refresh the page and try again.'
  if (status === 422) return serverMessage || 'Please correct the highlighted fields and try again.'
  if (status >= 500) return 'The server could not complete the request. Please try again later.'
  if (!error.response) return 'Unable to reach the server. Check your connection and try again.'
  return serverMessage || fallback
}

export function displayLoanDate(value) {
  if (!value) return '—'
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

export function displayLoanAmount(value) {
  const amount = Number(value)
  return Number.isFinite(amount)
    ? new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)
    : '—'
}

export function loanStatusClass(status) {
  return {
    pending: 'pending',
    approved: 'success',
    rejected: 'failed',
    paid: 'success'
  }[status] || 'pending'
}

export function displayLoanMonth(month, year) {
  if (!month) return '—'
  const date = new Date(2000, Number(month) - 1, 1)
  const monthName = Number.isNaN(date.getTime())
    ? String(month)
    : new Intl.DateTimeFormat(undefined, { month: 'long' }).format(date)
  return year ? `${monthName} ${year}` : monthName
}
