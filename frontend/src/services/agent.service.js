import api from '@/utils/axios'
import { API_ENDPOINTS } from '@/constants/apiEndpoints'

// Searching, long answers and busy AI models take far longer than normal API calls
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
}
