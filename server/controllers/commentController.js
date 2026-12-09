
import Comment from '../models/Comment.js'
import Ticket from '../models/Ticket.js'

// CHECK WHETHER THE USER CAN ACCESS THIS TICKET
const canAccessTicket = (ticket, user) => {
  if (user.role === 'admin') {
    return true
  }

  if (user.role === 'customer') {
    return String(ticket.createdBy) === String(user._id)
  }

  if (user.role === 'staff') {
    const assignedStaffId = ticket.assignedTo?._id || ticket.assignedTo

    return (
      assignedStaffId &&
      String(assignedStaffId) === String(user._id)
    )
  }

  return false
}

// ADD COMMENT TO TICKET
export const addComment = async (req, res) => {
  try {
    const { message } = req.body
    const { ticketId } = req.params

    if (!['customer', 'staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    if (
      typeof message !== 'string' ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Comment cannot be empty'
      })
    }

    if (message.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Comment cannot exceed 2000 characters'
      })
    }

    const ticket = await Ticket.findOne({ ticketId })

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      })
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'You cannot comment on this ticket'
      })
    }

    // Save the conversation message
    const comment = await Comment.create({
      ticket: ticket._id,
      user: req.user._id,
      message: message.trim()
    })

    // Record the first actual staff/admin response.
    // Customer messages are not counted as staff responses.
    if (
      ['staff', 'admin'].includes(req.user.role) &&
      !ticket.firstResponseAt
    ) {
      ticket.firstResponseAt = new Date()
      await ticket.save()
    }

    const populatedComment = await Comment.findById(comment._id)
      .populate('user', 'name email role')

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comment: populatedComment
    })
  } catch (error) {
    console.error('Add Comment Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to add comment',
      error: error.message
    })
  }
}

// GET TICKET COMMENTS
export const getComments = async (req, res) => {
  try {
    if (!['customer', 'staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    const { ticketId } = req.params

    const ticket = await Ticket.findOne({ ticketId })

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      })
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'You cannot view these comments'
      })
    }

    const comments = await Comment.find({
      ticket: ticket._id
    })
      .populate('user', 'name email role')
      .sort({ createdAt: 1 })

    return res.status(200).json({
      success: true,
      totalComments: comments.length,
      comments
    })
  } catch (error) {
    console.error('Get Comments Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch comments',
      error: error.message
    })
  }
}
