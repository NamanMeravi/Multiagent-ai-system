import jwt from 'jsonwebtoken'

// Lets the request through only with a valid token in the cookie.
// req.token is passed on to the chat service, which reads the user's id from it.
export const requireUser = (req, res, next) => {
    const token = req.cookies?.token

    if (!token) {
        return res.status(401).json({ message: 'Token not provided.' })
    }

    try {
        // Throws if the token was changed or has expired
        jwt.verify(token, process.env.JWT_KEY)
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token.' })
    }

    req.token = token
    return next()
}
