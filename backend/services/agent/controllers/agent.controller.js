import { z } from 'zod'
import { agentGraph } from '../graph/agent.graph.js'
import { getMessages, saveMessage } from '../services/chat.client.js'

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

    // 2. Run the graph: the router picks an agent, the agent answers
    const { agent, reason, content, sources } = await agentGraph.invoke({ messages })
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
            ...(sources?.length && { sources })
        }
    })

    return res.status(200).json({ routeReason: reason, userMessage, assistantMessage })
}
