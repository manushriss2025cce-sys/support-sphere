
import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import {
  updateProfile,
  changePassword,
} from '../controllers/profileController.js'

const router = express.Router()

// Update profile
router.patch('/update', authMiddleware, updateProfile)

// Change password
router.patch('/change-password', authMiddleware, changePassword)

export default router
