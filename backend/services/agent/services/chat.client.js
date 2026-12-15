// Calls the chat service directly (not through the gateway), as the logged-in user.
// The chat service checks that the conversation belongs to that user.
const request = async (path, { userId, ...options }) => {
    const res = await fetch(`${process.env.CHAT_SERVICE}${path}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
        signal: AbortSignal.timeout(10_000)
    }).catch((error) => {
        // Service down or too slow. `expose`: index.js may show this message to the user
        console.log('chat service unavailable:', error.cause?.code ?? error.name)
        throw Object.assign(new Error('chat service unavailable'), { status: 503, expose: true })
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
        const error = new Error(data.message || `Chat service error: ${res.status}`)
        error.status = res.status
        // 4xx messages (e.g. "Conversation not found") are safe to show to the user
        error.expose = res.status < 500
        throw error
    }
    return data
}

export const getMessages = async ({ userId, conversationId }) => {
    const { messages } = await request(`/conversations/${conversationId}/messages`, { userId })
    return messages
}

export const saveMessage = async ({ userId, conversationId, message }) => {
    const { data } = await request(`/conversations/${conversationId}/messages`, {
        userId,
        method: 'POST',
        body: JSON.stringify(message)
    })
    return data
}
