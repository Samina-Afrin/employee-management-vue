import http from './http'

export async function getAttendanceCapabilities() {
  const { data } = await http.get('/api/attendances/capabilities')

  return data?.data
}

export async function getAttendanceList(params = {}) {
  const { data } = await http.get('/api/attendances', { params })

  return data
}

export async function getAttendanceById(id) {
  const { data } = await http.get(`/api/attendances/${encodeURIComponent(id)}`)

  return data?.data
}

export async function getMyAttendanceList(params = {}) {
  const { data } = await http.get('/api/my-attendances', { params })

  return data
}

export async function getMyAttendanceById(id) {
  const { data } = await http.get(`/api/my-attendances/${encodeURIComponent(id)}`)

  return data?.data
}

export async function createAttendance(payload) {
  const { data } = await http.post('/api/attendances', payload)

  return data?.data
}

export async function updateAttendance(id, payload) {
  const { data } = await http.put(
    `/api/attendances/${encodeURIComponent(id)}`,
    payload
  )

  return data?.data
}

export async function getEmployeeList(params = {}) {
  const { data } = await http.get('/api/employees', { params })

  return data
}

export const attendanceStatuses = [
  { value: 1, label: 'Present', badgeClass: 'success' },
  { value: 2, label: 'Late', badgeClass: 'pending' },
  { value: 3, label: 'Absent', badgeClass: 'failed' },
  { value: 4, label: 'Leave', badgeClass: 'pending' },
  { value: 5, label: 'Holiday', badgeClass: 'success' }
]

export function attendanceStatus(status) {
  return attendanceStatuses.find((item) => item.value === Number(status))
    || { label: 'Unknown status', badgeClass: 'pending' }
}

export function attendanceErrorMessage(error, fallback) {
  const status = error.response?.status
  const serverMessage = error.response?.data?.message

  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (status === 403) {
    return 'You do not have permission to access this attendance feature.'
  }

  if (status === 404) {
    return 'The requested attendance record was not found.'
  }

  if (status === 419) {
    return 'Your session or CSRF token has expired. Refresh the page and try again.'
  }

  if (status === 422) {
    return serverMessage || 'Please correct the validation errors and try again.'
  }

  if (status >= 500) {
    return 'The server could not complete the request. Please try again later.'
  }

  if (!error.response) {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  return serverMessage || fallback
}

export function displayAttendanceDate(value) {
  if (!value) {
    return '—'
  }

  const date = new Date(`${value}T00:00:00Z`)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

export function displayAttendanceTime(value) {
  return value ? String(value).slice(0, 5) : '—'
}
