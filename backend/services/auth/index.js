// Must be the first import: loads .env before any other module (e.g. the shared
// Redis client) reads process.env. Imports run before the code below them.
import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import { DBconnect } from './config/db.js'
import { connectRedis } from '../../shared/redis/redis.js'
import authroute from './routes/auth.route.js'

const PORT = process.env.PORT

const app = express()

// Requests arrive through the gateway on this machine; trust its X-Forwarded-For
// header so req.ip is the real client IP (stored in the session)
app.set('trust proxy', 'loopback')

app.use(express.json())
app.use(cookieParser())

app.use('/',authroute)

// 404 for unknown routes
app.use((req,res)=>{
    res.status(404).json({ message: "Route not found" })
})

// Global error handler (catches errors passed to next() and rejected async handlers)
app.use((err,req,res,next)=>{
    const status = err.status || 500
    // Client errors (e.g. malformed JSON) are safe to explain; server errors stay generic
    if (status >= 500) console.log(err, "unhandled error in auth service")
    res.status(status).json({
        message: status < 500 && err.expose ? err.message : "Internal server error"
    })
})

// Connect to MongoDB and Redis first, then start accepting requests
await DBconnect()
await connectRedis()

app.listen(PORT,()=>{
    console.log(`auth started at port ${PORT}`);
})
