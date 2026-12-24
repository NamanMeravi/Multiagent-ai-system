import jwt from 'jsonwebtoken'

// Stops requests without a valid login before they reach a protected service.
// Valid token in the cookie  ->  req.user = { userId, username }
export const requireAuth = (req, res, next)=>{
    const token = req.cookies?.token

    if (!token) {
        return res.status(401).json({ message: "Token not provided." })
    }

    try {
        // Throws if the token was changed or has expired
        const decoded = jwt.verify(token, process.env.JWT_KEY)
        req.user = { userId: decoded.id, username: decoded.username }
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token." })
    }

    return next()
}
