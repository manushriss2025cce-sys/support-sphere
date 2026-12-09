
import Comment from '../models/Comment.js'
import Ticket from '../models/Ticket.js'

// ADD COMMENT TO TICKET
export const addComment = async (req, res) => {
  try {
    const { message } = req.body
    const { ticketId } = req.params

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment cannot be empty'
      })
    }

    const ticket = await Ticket.findOne({ ticketId })

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      })
    }

    if (
      req.user.role === 'customer' &&
      ticket.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You cannot comment on this ticket'
      })
    }

    if (!['customer', 'staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    // Save the conversation message
    const comment = await Comment.create({
      ticket: ticket._id,
      user: req.user._id,
      message: message.trim()
    })

    // Record the first actual staff/admin response
    // Customer messages must not count as staff responses.
    if (
      ['staff', 'admin'].includes(req.user.role) &&
      !ticket.firstResponseAt
    ) {
      ticket.firstResponseAt = new Date()
      await ticket.save()
    }

    const populatedComment = await Comment.findById(comment._id)
      .populate('user', 'name email role')

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comment: populatedComment
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET TICKET COMMENTS
export const getComments = async (req, res) => {
  try {
    const { ticketId } = req.params

    const ticket = await Ticket.findOne({ ticketId })

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      })
    }

    if (
      req.user.role === 'customer' &&
      ticket.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You cannot view these comments'
      })
    }

    if (!['customer', 'staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    const comments = await Comment.find({
      ticket: ticket._id
    })
      .populate('user', 'name email role')
      .sort({ createdAt: 1 })

    res.status(200).json({
      success: true,
      totalComments: comments.length,
      comments
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}
