import { z } from 'zod'
import { agents } from '../agents/index.js'
import { routeQuery } from '../router/router.js'
import { getMessages, saveMessage } from '../services/chat.client.js'
import { getFilePath } from '../files/storage.js'

const bodySchema = z.object({
    // Goes into the chat service URL, so only accept a real MongoDB id
    conversationId: z.string().regex(/^[a-f\d]{24}$/i, 'conversationId is invalid'),
    // Same limit as the input box in the frontend
    query: z.string().trim().min(1, 'query is required').max(20000, 'query is too long')
})

// How much of the conversation the agents see (10 questions and answers)
const HISTORY_LIMIT = 20

// POST /query   body: { conversationId, query }
// Express 5 passes rejected promises to the error handler in index.js
export const handleQuery = async (req, res) => {
    const body = bodySchema.safeParse(req.body ?? {})
    if (!body.success) {
        return res.status(400).json({ message: body.error.issues[0].message })
    }
    const { conversationId, query } = body.data
    const { userId } = req

    // 1. Conversation so far (404 if it isn't this user's) + the new question
    const history = await getMessages({ userId, conversationId })
    const messages = [
        ...history.slice(-HISTORY_LIMIT).map(({ role, content }) => ({ role, content })),
        { role: 'user', content: query }
    ]

    // 2. Pick an agent and run it
    const { agent, reason } = await routeQuery(messages)
    const { content, sources, files } = await agents[agent].run({ messages, userId })
    if (!content?.trim()) throw new Error(`${agent} agent returned an empty answer`)

    // 3. Save both only now, so "Try again" after a failure doesn't duplicate the question
    const userMessage = await saveMessage({
        userId,
        conversationId,
        message: { role: 'user', content: query }
    })
    const assistantMessage = await saveMessage({
        userId,
        conversationId,
        message: {
            role: 'assistant',
            content,
            agent,
            ...(sources?.length && { sources }),
            ...(files?.length && { files })
        }
    })

    return res.status(200).json({ routeReason: reason, userMessage, assistantMessage })
}

// GET /files/:fileId?filename=...   Downloads a PDF / deck this user generated
export const downloadFile = (req, res, next) => {
    const { fileId } = req.params
    const notFound = () => res.status(404).json({ message: 'File not found' })

    const filePath = getFilePath(req.userId, fileId)
    if (!filePath) return notFound()

    // The name only labels the download; the real extension always wins
    const extension = fileId.split('.').pop()
    const requested = typeof req.query.filename === 'string' ? req.query.filename : ''
    const filename = requested.endsWith(`.${extension}`) ? requested : `document.${extension}`

    res.download(filePath, filename, (error) => {
        if (!error || res.headersSent) return
        if (error.code === 'ENOENT') return notFound()
        next(error)
    })
}
