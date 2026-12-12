import api from '@/utils/axios'
import { API_ENDPOINTS } from '@/constants/apiEndpoints'

// Generating a PDF or deck can take a minute, far longer than normal API calls
const AGENT_TIMEOUT_MS = 3 * 60 * 1000

// The multi-agent workflow (agent service, via the gateway)
export const agentService = {
  // Runs router -> agent; the backend saves both messages and returns them
  // as { routeReason, userMessage, assistantMessage }
  sendQuery: async ({ conversationId, query }) => {
    const { data } = await api.post(
      API_ENDPOINTS.AGENT.QUERY,
      { conversationId, query },
      { timeout: AGENT_TIMEOUT_MS },
    )
    return data
  },

  // Plain URL for <a href download>. The browser sends the auth cookie itself.
  getFileUrl: (file) => {
    const base = api.defaults.baseURL.replace(/\/$/, '')
    const query = new URLSearchParams({ filename: file.filename })
    return `${base}${API_ENDPOINTS.AGENT.FILE(file.fileId)}?${query}`
  },
}
