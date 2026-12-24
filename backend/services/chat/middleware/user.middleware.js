import jwt from "jsonwebtoken"

// Valid token in the cookie  ->  req.userId
// The id comes only from the signed JWT, so a client can't pretend to be another user.
export const requireUser = (req, res, next)=>{
    const token = req.cookies?.token

    if (!token) {
        return res.status(401).json({ message: "Token not provided." })
    }

    try {
        // Throws if the token was changed or has expired
        req.userId = jwt.verify(token, process.env.JWT_KEY).id
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token." })
    }

    return next()
}
