// Must be the first import: loads .env before the shared Redis client reads REDIS_URI
import 'dotenv/config'
import express from 'express'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { connectRedis } from '../shared/redis/redis.js'
import { proxyWithHeader } from './utils/proxyWithHeader.js'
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
app.use('/api/auth', proxyWithHeader(process.env.AUTH_SERVICE, 'auth'))

// Protected: the gateway checks the session, then tells the service who the user is
app.use('/api/chat', requireAuth, proxyWithHeader(process.env.CHAT_SERVICE, 'chat', { withUser: true }))
app.use('/api/agent', requireAuth, proxyWithHeader(process.env.AGENT_SERVICE, 'agent', { withUser: true }))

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

// Sessions are checked in Redis, so connect before accepting requests
await connectRedis()

app.listen(PORT,()=>{
    console.log(`gateway started at port ${PORT}`);
})
