import api from '@/utils/axios'
import { API_ENDPOINTS } from '@/constants/apiEndpoints'

// All auth API calls. Each function returns the response data ({ message, user }).
export const authService = {
  signup: async ({ username, email, password }) => {
    const { data } = await api.post(API_ENDPOINTS.AUTH.SIGNUP, { username, email, password })
    return data
  },

  login: async ({ email, password }) => {
    const { data } = await api.post(API_ENDPOINTS.AUTH.LOGIN, { email, password })
    return data
  },

  logout: async () => {
    const { data } = await api.post(API_ENDPOINTS.AUTH.LOGOUT)
    return data
  },

  getMe: async () => {
    const { data } = await api.get(API_ENDPOINTS.AUTH.ME)
    return data
  },
}
