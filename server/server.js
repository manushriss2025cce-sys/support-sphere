
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'

import { connectDB } from './config/db.js'

import authRoutes from './routes/authRoutes.js'
import ticketRoutes from './routes/ticketRoutes.js'
import commentRoutes from './routes/commentRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import profileRoutes from './routes/profileRoutes.js'
import auditRoutes from './routes/auditRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import aiRoutes from './routes/aiRoutes.js'

import startSlaMonitor from './services/slaMonitor.js'

dotenv.config()

const app = express()

// Security
app.use(helmet())

// CORS - Allow local frontend and deployed Vercel frontend
const allowedOrigins = [
  'http://localhost:5173',
  'https://support-sphere-pink.vercel.app',
  'https://support-sphere-4qkj5npba-manu-9da1.vercel.app'
]

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true
}))

// Body parser
app.use(express.json())

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/tickets', ticketRoutes)
app.use('/api/comments', commentRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/audit-logs', auditRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/ai', aiRoutes)

// Health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SupportSphere API is running!'
  })
})

const PORT = process.env.PORT || 5000

// Start Server
const startServer = async () => {
  try {
    console.log('Starting SupportSphere...')

    await connectDB()

    // Start automatic SLA monitoring
    startSlaMonitor()

    app.listen(PORT, () => {
      console.log(`SupportSphere server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Server startup error:', error.message)
    process.exit(1)
  }
}

startServer()
