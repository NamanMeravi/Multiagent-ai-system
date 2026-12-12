// Every backend endpoint in one place. Paths are relative to the axios baseURL (/api).
// Add a new block here when a new microservice is added to the gateway.
export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP: '/auth/signup',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  CHAT: {
    CONVERSATIONS: '/chat/conversations',
    MESSAGES: (conversationId) => `/chat/conversations/${conversationId}/messages`,
  },
  AGENT: {
    QUERY: '/agent/query',
    FILE: (fileId) => `/agent/files/${fileId}`,
  },
}
