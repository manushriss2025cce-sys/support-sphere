
import express from 'express'

import {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword
} from '../controllers/authController.js'

const router = express.Router()

// Register API
router.post('/register', registerUser)

// Login API
router.post('/login', loginUser)

// Forgot Password API
router.post('/forgot-password', forgotPassword)

// Reset Password API
router.post('/reset-password/:token', resetPassword)

export default router
