// The gateway checks the login and sends the user's id in the x-user-id header.
// This service trusts that header, so it must only be reachable through the gateway.
export const requireUser = (req, res, next) => {
    const userId = req.get('x-user-id')

    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' })
    }

    req.userId = userId
    return next()
}
