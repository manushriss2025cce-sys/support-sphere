
import Notification from '../models/Notification.js'
import User from '../models/User.js'
import Ticket from '../models/Ticket.js'

// GET LOGGED-IN USER NOTIFICATIONS
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id
    })
      .populate('ticket', 'ticketId title status')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      notifications
    })
  } catch (error) {
    console.error('Get notifications error:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications'
    })
  }
}

// MARK ONE NOTIFICATION AS READ
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user._id
      },
      { isRead: true },
      { new: true }
    )

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      notification
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update notification'
    })
  }
}

// MARK ALL NOTIFICATIONS AS READ
export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false
      },
      { isRead: true }
    )

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update notifications'
    })
  }
}

// CREATE HUMAN SUPPORT ESCALATION
export const createEscalation = async (req, res) => {
  try {
    const { reason, ticketId } = req.body

    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Only customers can request human support escalation'
      })
    }

    if (!reason || typeof reason !== 'string' || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an escalation reason'
      })
    }

    let ticket = null

    // VALIDATE OPTIONAL TICKET ID
    if (ticketId) {
      ticket = await Ticket.findOne({
        ticketId: ticketId.trim(),
        createdBy: req.user._id
      })

      if (!ticket) {
        return res.status(404).json({
          success: false,
          message: 'Ticket not found or access denied'
        })
      }
    }

    // FIND ALL STAFF MEMBERS AND ADMINS
    const supportTeam = await User.find({
      role: { $in: ['staff', 'admin'] }
    }).select('_id')

    if (supportTeam.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No support team members are currently available'
      })
    }

    const notifications = supportTeam.map((member) => ({
      recipient: member._id,
      ticket: ticket ? ticket._id : null,
      title: 'Human Support Escalation',
      message: `${req.user.name} requested human support. Reason: ${reason.trim()}${ticket ? ` | Ticket ID: ${ticket.ticketId}` : ''}`,
      type: 'HUMAN_ESCALATION'
    }))

    await Notification.insertMany(notifications)

    return res.status(201).json({
      success: true,
      message: 'Your request has been sent to the human support team',
      ticketId: ticket ? ticket.ticketId : null
    })

  } catch (error) {
    console.error('Human escalation error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to submit your escalation request'
    })
  }
}
