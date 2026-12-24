// Must be the first import: loads .env before any other module reads process.env
import 'dotenv/config'
import express from 'express'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { proxyTo } from './utils/proxy.js'
import { requireAuth } from './middleware/auth.middleware.js'

const PORT = process.env.PORT

const app = express()

// Request logging. No body parser here: the gateway forwards raw request bodies to the services.
app.use(morgan('dev'))
// Only reads cookies (for requireAuth); the Cookie header is still forwarded unchanged
app.use(cookieParser())

app.get('/',(req,res)=>{
  res.send('hello from gateway')
})

// Public: the auth service handles its own login checks
app.use('/api/auth', proxyTo(process.env.AUTH_SERVICE, 'auth'))

// Protected: requests without a valid token stop here; each service also verifies the token itself
app.use('/api/chat', requireAuth, proxyTo(process.env.CHAT_SERVICE, 'chat'))
app.use('/api/agent', requireAuth, proxyTo(process.env.AGENT_SERVICE, 'agent'))

// 404 for unknown routes
app.use((req,res)=>{
  res.status(404).json({ message: "Route not found" })
})

// Global error handler
app.use((err,req,res,next)=>{
  const status = err.status || 500
  if (status >= 500) console.log(err, "unhandled error in gateway")
  res.status(status).json({
    message: status < 500 && err.expose ? err.message : "Internal server error"
  })
})

app.listen(PORT,()=>{
    console.log(`gateway started at port ${PORT}`);
})
