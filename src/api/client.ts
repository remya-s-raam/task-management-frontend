import axios from 'axios'

const apiUrl = (
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000'
).replace(/\/+$/, '')

export const apiClient = axios.create({
  baseURL: apiUrl,

  timeout: 15000,

  withCredentials: true,

  withXSRFToken: true,

  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

export async function initializeCsrf(): Promise<void> {
  await apiClient.get('/sanctum/csrf-cookie')
}

export default apiClient