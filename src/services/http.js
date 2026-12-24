import axios from 'axios'

const apiBaseUrl = (
  process.env.VUE_APP_API_BASE_URL || 'http://localhost:8000'
).replace(/\/+$/, '')

const http = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  }
})

export default http
