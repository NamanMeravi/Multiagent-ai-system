// Must be the first import: loads .env before any other module reads process.env
import 'dotenv/config'
import express from 'express'
import { DBconnect } from './config/db.js'
import chatroute from './routes/chat.route.js'

const PORT = process.env.PORT

const app = express()

// Requests arrive through the gateway on this machine; trust its X-Forwarded-For header
app.set('trust proxy', 'loopback')

app.use(express.json())

app.use('/', chatroute)

// 404 for unknown routes
app.use((req,res)=>{
    res.status(404).json({ message: "Route not found" })
})

// Global error handler (catches errors passed to next() and rejected async handlers)
app.use((err,req,res,next)=>{
    const status = err.status || 500
    // Client errors (e.g. malformed JSON) are safe to explain; server errors stay generic
    if (status >= 500) console.log(err, "unhandled error in chat service")
    res.status(status).json({
        message: status < 500 && err.expose ? err.message : "Internal server error"
    })
})

// Connect to MongoDB first, then start accepting requests
await DBconnect()

app.listen(PORT,()=>{
    console.log(`chat started at port ${PORT}`);
})
