import http from './http'

export async function getMyLeaveOptions(params = {}) {
  const { data } = await http.get('/api/my-leaves/options', { params })

  return data?.data
}

export async function getMyLeaveList(params = {}) {
  const { data } = await http.get('/api/my-leaves', { params })

  return data
}

export async function getMyLeaveById(id) {
  const { data } = await http.get(`/api/my-leaves/${encodeURIComponent(id)}`)

  return data?.data
}

export async function applyForLeave(payload) {
  const { data } = await http.post('/api/my-leaves', payload)

  return data?.data
}

export function leaveErrorMessage(error, fallback) {
  const status = error.response?.status
  const serverMessage = error.response?.data?.message

  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (status === 403) {
    return 'You do not have permission to access this leave feature.'
  }

  if (status === 404) {
    return 'The leave record or employee profile could not be found.'
  }

  if (status === 419) {
    return 'Your session or CSRF token has expired. Refresh the page and try again.'
  }

  if (status === 422) {
    return serverMessage || 'Please correct the highlighted fields and try again.'
  }

  if (status >= 500) {
    return 'The server could not complete the request. Please try again later.'
  }

  if (!error.response) {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  return serverMessage || fallback
}

export function displayLeaveDate(value) {
  if (!value) {
    return '—'
  }

  const dateValue = String(value).slice(0, 10)
  const date = new Date(`${dateValue}T00:00:00Z`)

  if (Number.isNaN(date.getTime())) {
    return dateValue
  }

  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

export function displayLeaveDays(value) {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  const days = Number(value)

  return Number.isFinite(days)
    ? new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(days)
    : '—'
}

export function leaveStatusClass(status) {
  return {
    1: 'pending',
    2: 'success',
    3: 'failed'
  }[Number(status)] || 'pending'
}
