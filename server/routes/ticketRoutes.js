
import express from 'express'

import {
  createTicket,
  getMyTickets,
  getAllTickets,
  getTicketDetails,
  updateTicketStatus,
  getStaffMembers,
  assignTicket,
  getMyAssignedTickets,
  getSlaOverview
} from '../controllers/ticketController.js'

import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// CREATE TICKET
router.post('/', authMiddleware, createTicket)

// CUSTOMER TICKETS
router.get('/my-tickets', authMiddleware, getMyTickets)

// STAFF / ADMIN TICKETS
router.get('/all', authMiddleware, getAllTickets)

// MY ASSIGNED TICKETS
router.get('/my-assigned', authMiddleware, getMyAssignedTickets)

// GET STAFF MEMBERS
router.get('/staff-members', authMiddleware, getStaffMembers)

// SLA OVERVIEW
router.get('/sla-overview', authMiddleware, getSlaOverview)

// UPDATE TICKET STATUS
router.patch('/:ticketId/status', authMiddleware, updateTicketStatus)

// ASSIGN TICKET
router.patch('/:ticketId/assign', authMiddleware, assignTicket)

// SINGLE TICKET DETAILS
router.get('/:ticketId', authMiddleware, getTicketDetails)

export default router
