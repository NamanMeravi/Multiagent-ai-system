// Must be the first import: loads .env before any other module reads process.env
import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import agentRoute from './routes/agent.route.js'

const PORT = process.env.PORT

const app = express()

app.use(express.json())
app.use(cookieParser())

app.use('/', agentRoute)

// 404 for unknown routes
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' })
})

// Global error handler (catches errors passed to next() and rejected async handlers)
app.use((err, req, res, next) => {
    // Only errors marked `expose` (bad input, busy AI model) have a message meant for the user.
    // Anything else, even with a status (e.g. a Gemini 400), is our problem and stays generic.
    if (!err.expose) console.log(err, 'unhandled error in agent service')
    res.status(err.expose ? err.status : 500).json({
        message: err.expose ? err.message : 'The agents could not answer. Please try again.'
    })
})

app.listen(PORT, () => {
    console.log(`agent started at port ${PORT}`)
})
