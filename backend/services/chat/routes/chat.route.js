import express from 'express'
import { createConversation, getConversations, saveMessage, getMessages } from '../controllers/chat.controller.js'
import { requireUser } from '../middleware/user.middleware.js'

const router = express.Router()

// Every chat route needs a user (verified from the JWT cookie)
router.use(requireUser)

// Reached through the gateway with the /api/chat prefix, e.g. /api/chat/conversations
router.post('/conversations', createConversation)
router.get('/conversations', getConversations)

router.get('/conversations/:conversationId/messages', getMessages)
router.post('/conversations/:conversationId/messages', saveMessage)

export default router
