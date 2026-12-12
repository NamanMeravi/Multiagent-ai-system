import jwt from 'jsonwebtoken'
import { getSession } from '../../../shared/redis/session.js'


export const authUser= async(req, res, next)=> {
    const token = req.cookies?.token

    if (!token) {
        return res.status(401).json({
            message: "Token not provided."
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_KEY)

        // The token is only valid while its session still exists in Redis
        const session = await getSession(decoded.sid)
        if (!session) {
            return res.status(401).json({
                message: "Session expired or logged out."
            })
        }

        req.user = { id: session.userId, sid: decoded.sid, ...session }

        return next()
    } catch (error) {
        if (error.name !== 'JsonWebTokenError' && error.name !== 'TokenExpiredError') {
            return next(error)
        }
        return res.status(401).json({
            message: "Invalid token."
        })
    }

}
