import { randomUUID } from 'crypto'
import redis from './redis.js'

// Sessions last as long as the JWT and the cookie (1 day)
export const SESSION_TTL_SECONDS = 24 * 60 * 60

const sessionKey = (sessionId) => `session:${sessionId}`

// Creates a session for a user and returns its id.
// Stored as  session:<id>  ->  { userId, username, email, ip, userAgent, createdAt }
export const createSession = async(user, meta = {})=>{
    const sessionId = randomUUID()

    const session = {
        userId: user._id.toString(),
        username: user.username,
        email: user.email,
        ip: meta.ip,
        userAgent: meta.userAgent,
        createdAt: new Date().toISOString()
    }

    await redis.set(sessionKey(sessionId), JSON.stringify(session), 'EX', SESSION_TTL_SECONDS)

    return sessionId
}

// Returns the session object, or null if it expired or was logged out
export const getSession = async(sessionId)=>{
    if (!sessionId) return null
    const data = await redis.get(sessionKey(sessionId))
    return data ? JSON.parse(data) : null
}

export const deleteSession = async(sessionId)=>{
    if (!sessionId) return
    await redis.del(sessionKey(sessionId))
}
