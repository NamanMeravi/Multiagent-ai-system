import express from 'express'
import { handleQuery, downloadFile } from '../controllers/agent.controller.js'
import { requireUser } from '../middleware/user.middleware.js'

const router = express.Router()

router.use(requireUser)

// Reached through the gateway as /api/agent/query
router.post('/query', handleQuery)

// Reached through the gateway as /api/agent/files/:fileId
router.get('/files/:fileId', downloadFile)

export default router
