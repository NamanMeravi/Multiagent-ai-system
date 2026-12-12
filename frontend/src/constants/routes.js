// Frontend page paths. Use these instead of hard-coded strings in links/navigation.
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  CHAT: '/chat',
  CONVERSATION: '/chat/:conversationId',
}

export const conversationPath = (conversationId) => `${ROUTES.CHAT}/${conversationId}`
