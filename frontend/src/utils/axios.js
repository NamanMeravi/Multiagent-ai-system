import axios from 'axios'
import { API_ENDPOINTS } from '@/constants/apiEndpoints'

// Single axios instance used by every service file.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  // Send the httpOnly auth cookie with every request
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ---- 401 handling -------------------------------------------------------
// AuthProvider registers a callback here, so that when any request comes back
// 401 (session expired / logged out elsewhere) the app clears the user and
// redirects to login. Kept as a callback so this file doesn't depend on React.
let onUnauthorized = null

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler
}

// These endpoints return 401 as a normal answer ("not logged in" / "wrong
// password"), so they must not trigger a forced logout.
const IGNORE_401 = [API_ENDPOINTS.AUTH.ME, API_ENDPOINTS.AUTH.LOGIN, API_ENDPOINTS.AUTH.SIGNUP]

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url

    if (status === 401 && onUnauthorized && !IGNORE_401.includes(url)) {
      onUnauthorized()
    }

    return Promise.reject(error)
  },
)

export default api
