import api from '@/utils/axios'
import { API_ENDPOINTS } from '@/constants/apiEndpoints'

// Conversations and their messages (chat service, via the gateway)
export const chatService = {
  getConversations: async () => {
    const { data } = await api.get(API_ENDPOINTS.CHAT.CONVERSATIONS)
    return data.conversations
  },

  createConversation: async (title) => {
    const { data } = await api.post(API_ENDPOINTS.CHAT.CONVERSATIONS, title ? { title } : {})
    return data.conversation
  },

  getMessages: async (conversationId) => {
    const { data } = await api.get(API_ENDPOINTS.CHAT.MESSAGES(conversationId))
    return data.messages
  },
}
