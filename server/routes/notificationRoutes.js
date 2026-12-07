
import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'

import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  createEscalation
} from '../controllers/notificationController.js'

const router = express.Router()

// Get logged-in user's notifications
router.get('/', authMiddleware, getNotifications)

// Mark all notifications as read
router.patch('/read-all', authMiddleware, markAllAsRead)

// Submit human support escalation
router.post('/escalate', authMiddleware, createEscalation)

// Mark one notification as read
router.patch('/:id/read', authMiddleware, markAsRead)

export default router
