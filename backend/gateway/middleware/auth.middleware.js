import jwt from 'jsonwebtoken'
import { getSession } from '../../shared/redis/session.js'

// Checks the login once, at the gateway, for every protected service.
// Valid token + live Redis session  ->  req.user = { userId, username, email, sid }
// The proxy then passes req.user.userId to the service as the x-user-id header.
export const requireAuth = async(req, res, next)=>{
    const token = req.cookies?.token

    if (!token) {
        return res.status(401).json({ message: "Token not provided." })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_KEY)

        const session = await getSession(decoded.sid)
        if (!session) {
            return res.status(401).json({ message: "Session expired or logged out." })
        }

        req.user = {
            userId: session.userId,
            username: session.username,
            email: session.email,
            sid: decoded.sid
        }

        return next()
    } catch (error) {
        if (error.name !== 'JsonWebTokenError' && error.name !== 'TokenExpiredError') {
            return next(error)
        }
        return res.status(401).json({ message: "Invalid token." })
    }
}
