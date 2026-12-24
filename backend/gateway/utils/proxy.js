import proxy from "express-http-proxy"

// Forwards requests to a service unchanged, including the cookie that holds the JWT.
// Returns 413 if the request body is over 1 MB, 503 if the service is down.
export const proxyTo = (serviceUrl, name)=>{
    return proxy(serviceUrl,{
        proxyErrorHandler:(err, res, next)=>{
            if (err.type === "entity.too.large") {
                return res.status(413).json({ message: "Request is too large" })
            }
            console.log(`${name} service unavailable:`, err.code || err.message)
            res.status(503).json({ message: `${name} service unavailable` })
        }
    })
}
