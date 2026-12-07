
import express from 'express'

import {
  getAllUsers,
  updateUserRole
} from '../controllers/adminController.js'

import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// GET ALL USERS
router.get('/users', authMiddleware, getAllUsers)

// UPDATE USER ROLE
router.patch('/users/:userId/role', authMiddleware, updateUserRole)

export default router
