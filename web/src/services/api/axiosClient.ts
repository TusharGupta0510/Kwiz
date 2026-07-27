import axios from 'axios'
import type { ProblemDetail } from '@apptypes/api.types'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT on every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Normalize error responses
apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    const problem: ProblemDetail = error.response?.data ?? {
      status: 500,
      detail: 'An unexpected error occurred',
    }
    return Promise.reject(problem)
  }
)
