import proxy from "express-http-proxy"

// Headers the gateway sets itself. Any copy sent by the client is removed first,
// so nobody can pretend to be another user by sending their own x-user-id.
const TRUSTED_HEADERS = ["x-user-id"]

// Proxy to a service.
//  - withUser: adds x-user-id from req.user (set by requireAuth)
//  - returns 413 if the request body is over 1 MB, 503 if the service is down
export const proxyWithHeader = (serviceUrl, name, { withUser = false } = {})=>{
    return proxy(serviceUrl,{
        proxyReqOptDecorator:(proxyReqOpts, srcReq)=>{
            TRUSTED_HEADERS.forEach((header)=> delete proxyReqOpts.headers[header])

            if (withUser && srcReq.user?.userId) {
                proxyReqOpts.headers["x-user-id"] = srcReq.user.userId
            }

            // express-http-proxy uses the returned object, so this return is required
            return proxyReqOpts
        },
        proxyErrorHandler:(err, res, next)=>{
            if (err.type === "entity.too.large") {
                return res.status(413).json({ message: "Request is too large" })
            }
            console.log(`${name} service unavailable:`, err.code || err.message)
            res.status(503).json({ message: `${name} service unavailable` })
        }
    })
}
