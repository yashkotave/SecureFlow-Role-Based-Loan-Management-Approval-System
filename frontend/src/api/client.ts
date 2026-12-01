import axios, { AxiosError } from 'axios'
import { getToken, clearToken } from '@/lib/token-store'
import { AppError, parseAppError } from '@/lib/app-error'
import type { ApiErrorResponse } from '@/api/types'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response?.status === 401) {
      clearToken()
      window.dispatchEvent(new Event('secureflow:unauthorized'))
      if (!['/login', '/register'].includes(window.location.pathname)) {
        window.location.assign('/login')
      }
    }
    return Promise.reject(parseAppError(error))
  },
)

export { AppError }
export default api
