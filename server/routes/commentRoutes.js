
import express from 'express'

import {
  addComment,
  getComments
} from '../controllers/commentController.js'

import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// ADD COMMENT
router.post('/:ticketId', authMiddleware, addComment)

// GET COMMENTS
router.get('/:ticketId', authMiddleware, getComments)

export default router
