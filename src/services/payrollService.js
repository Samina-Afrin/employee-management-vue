import http from './http'

export async function getMyPayrollList(params = {}) {
  const { data } = await http.get('/api/my-payrolls', { params })

  return data
}

export async function getMyPayrollById(id) {
  const { data } = await http.get(`/api/my-payrolls/${encodeURIComponent(id)}`)

  return data?.data
}

export function payrollErrorMessage(error, fallback) {
  const status = error.response?.status
  const serverMessage = error.response?.data?.message

  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (status === 403) {
    return 'You do not have permission to access this payroll information.'
  }

  if (status === 404) {
    return 'The payroll record or employee profile could not be found.'
  }

  if (status === 419) {
    return 'Your session or CSRF token has expired. Refresh the page and try again.'
  }

  if (status === 422) {
    return serverMessage || 'The payroll filters are invalid.'
  }

  if (status >= 500) {
    return 'The server could not complete the request. Please try again later.'
  }

  if (!error.response) {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  return serverMessage || fallback
}

export function displayPayrollAmount(value) {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  const amount = Number(value)

  return Number.isFinite(amount)
    ? `৳ ${new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`
    : '—'
}

export function displayPayrollDate(value) {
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

export function displayPayrollPeriod(month, year) {
  const monthNumber = Number(month)
  const yearNumber = Number(year)

  if (!Number.isInteger(monthNumber) || monthNumber < 1 || monthNumber > 12) {
    return yearNumber ? String(yearNumber) : '—'
  }

  const date = new Date(Date.UTC(yearNumber, monthNumber - 1, 1))

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

export function payrollStatusLabel(status) {
  const labels = {
    pending: 'Pending',
    paid: 'Paid',
    cancelled: 'Cancelled'
  }

  return labels[status] || 'Unknown'
}

export function payrollStatusClass(status) {
  return {
    paid: 'success',
    cancelled: 'failed',
    pending: 'pending'
  }[status] || 'pending'
}
