import proxy from "express-http-proxy"

// Headers the gateway sets itself. Any copy sent by the client is removed first,
// so nobody can pretend to be another user by sending their own x-user-id.
const TRUSTED_HEADERS = ["x-user-id"]

// Proxy to a service.
//  - forwards the real client IP (x-forwarded-for)
//  - withUser: adds x-user-id from req.user (set by requireAuth)
//  - returns 503 if the service is down
export const proxyWithHeader = (serviceUrl, name, { withUser = false } = {})=>{
    return proxy(serviceUrl,{
        proxyReqOptDecorator:(proxyReqOpts, srcReq)=>{
            TRUSTED_HEADERS.forEach((header)=> delete proxyReqOpts.headers[header])

            const prior = srcReq.headers["x-forwarded-for"]
            proxyReqOpts.headers["x-forwarded-for"] = prior ? `${prior}, ${srcReq.ip}` : srcReq.ip

            if (withUser && srcReq.user?.userId) {
                proxyReqOpts.headers["x-user-id"] = srcReq.user.userId
            }

            // express-http-proxy uses the returned object, so this return is required
            return proxyReqOpts
        },
        proxyErrorHandler:(err, res, next)=>{
            console.log(`${name} service unavailable:`, err.code || err.message)
            res.status(503).json({ message: `${name} service unavailable` })
        }
    })
}
