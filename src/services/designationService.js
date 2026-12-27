import http from './http'

export async function getMyDesignation() {
  const { data } = await http.get('/api/my-designation')

  return data?.data
}

export function designationErrorMessage(error, fallback) {
  const status = error.response?.status
  const serverMessage = error.response?.data?.message

  if (status === 401) {
    return 'Your session has expired. Please sign in again.'
  }

  if (status === 403) {
    return 'You do not have permission to access this designation information.'
  }

  if (status === 404) {
    return serverMessage || 'Your assigned designation could not be found.'
  }

  if (status === 419) {
    return 'Your session or CSRF token has expired. Refresh the page and try again.'
  }

  if (status === 422) {
    return serverMessage || 'The designation request is invalid.'
  }

  if (status >= 500) {
    return 'The server could not complete the request. Please try again later.'
  }

  if (!error.response) {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  return serverMessage || fallback
}
