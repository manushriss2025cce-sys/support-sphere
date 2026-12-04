
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import { connectDB } from './config/db.js'
import authRoutes from './routes/authRoutes.js'

dotenv.config()

const app = express()

// Middleware
app.use(helmet())

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}))

app.use(express.json())

// Authentication routes
app.use('/api/auth', authRoutes)
app.get('/api/auth/test', (req, res) => {
  res.json({
    success: true,
    message: 'Authentication routes are working!'
  })
})

// Home route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to SupportSphere API!'
  })
})

// Start server
const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    console.log('Starting SupportSphere...')

    await connectDB()

    app.listen(PORT, () => {
      console.log(`SupportSphere server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
