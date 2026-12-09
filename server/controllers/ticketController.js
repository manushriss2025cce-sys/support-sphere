
import Ticket from '../models/Ticket.js'
import User from '../models/User.js'
import Notification from '../models/Notification.js'
import { sendEmail } from '../config/email.js'
import auditLogger from '../utils/auditLogger.js'

// EMAIL HELPER
const notifyEmail = async (to, subject, html) => {
  if (!to) return

  try {
    await sendEmail(to, subject, html)
  } catch (error) {
    console.error('Notification email error:', error.message)
  }
}

// IN-APP NOTIFICATION HELPER
const notifyInApp = async (notificationData) => {
  try {
    await Notification.create(notificationData)
  } catch (error) {
    console.error('In-app notification error:', error.message)
  }
}

// SLA CONFIGURATION IN HOURS
const SLA_HOURS = {
  High: { response: 1, resolution: 8 },
  Medium: { response: 4, resolution: 24 },
  Low: { response: 8, resolution: 72 }
}

// CALCULATE SLA DEADLINES
const calculateSLA = (priority) => {
  const sla = SLA_HOURS[priority] || SLA_HOURS.Medium
  const now = new Date()

  return {
    responseDueAt: new Date(now.getTime() + sla.response * 3600000),
    resolutionDueAt: new Date(now.getTime() + sla.resolution * 3600000)
  }
}

// CHECK USER ACCESS TO A TICKET
const canAccessTicket = (ticket, user) => {
  if (user.role === 'admin') return true

  const createdById = ticket.createdBy?._id || ticket.createdBy
  const assignedToId = ticket.assignedTo?._id || ticket.assignedTo

  if (user.role === 'staff') {
    return assignedToId &&
      String(assignedToId) === String(user._id)
  }

  if (user.role === 'customer') {
    return String(createdById) === String(user._id)
  }

  return false
}

// CREATE TICKET
export const createTicket = async (req, res) => {
  try {
    const { title, category, priority, description } = req.body

    if (
      typeof title !== 'string' || !title.trim() ||
      typeof category !== 'string' || !category.trim() ||
      typeof description !== 'string' || !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Title, category and description are required.'
      })
    }

    const selectedPriority = SLA_HOURS[priority] ? priority : 'Medium'
    const slaDeadlines = calculateSLA(selectedPriority)

    const ticket = await Ticket.create({
      ticketId: `TKT-${Date.now()}`,
      title: title.trim(),
      category: category.trim(),
      priority: selectedPriority,
      description: description.trim(),
      createdBy: req.user._id,
      ...slaDeadlines
    })

    await ticket.populate('createdBy', 'name email')

    await auditLogger({
      action: 'TICKET_CREATED',
      description: `Ticket ${ticket.ticketId} was created by ${ticket.createdBy?.name || 'Customer'}.`,
      performedBy: req.user._id,
      targetId: ticket._id,
      targetType: 'Ticket'
    })

    const admins = await User.find({ role: 'admin' }).select('_id')

    await Promise.all(
      admins.map(admin =>
        notifyInApp({
          recipient: admin._id,
          ticket: ticket._id,
          title: 'New Ticket Created',
          message: `${ticket.createdBy?.name || 'A customer'} created ticket ${ticket.ticketId}: ${ticket.title}`,
          type: 'TICKET_CREATED'
        })
      )
    )

    void notifyEmail(
      ticket.createdBy?.email,
      `SupportSphere - Ticket Created (${ticket.ticketId})`,
      `
        <h2>Ticket Created Successfully!</h2>
        <p>Hello ${ticket.createdBy?.name || 'Customer'},</p>
        <p>Your support ticket has been created successfully.</p>
        <p><b>Ticket ID:</b> ${ticket.ticketId}</p>
        <p><b>Title:</b> ${ticket.title}</p>
        <p><b>Category:</b> ${ticket.category}</p>
        <p><b>Priority:</b> ${ticket.priority}</p>
        <p><b>Response Deadline:</b> ${ticket.responseDueAt}</p>
        <p><b>Resolution Deadline:</b> ${ticket.resolutionDueAt}</p>
        <p>Thank you for using SupportSphere!</p>
      `
    )

    return res.status(201).json({
      success: true,
      message: 'Ticket created successfully!',
      ticket
    })
  } catch (error) {
    console.error('Create ticket error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to create ticket.',
      error: error.message
    })
  }
}

// GET MY CUSTOMER TICKETS
export const getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      totalTickets: tickets.length,
      tickets
    })
  } catch (error) {
    console.error('Get my tickets error:', error)
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET ALL TICKETS
// ADMIN: ALL TICKETS
// STAFF: ONLY ASSIGNED TICKETS
export const getAllTickets = async (req, res) => {
  try {
    if (!['staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    const filter = req.user.role === 'admin'
      ? {}
      : { assignedTo: req.user._id }

    const tickets = await Ticket.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      totalTickets: tickets.length,
      tickets
    })
  } catch (error) {
    console.error('Get all tickets error:', error)
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET TICKETS ASSIGNED TO LOGGED-IN STAFF
export const getMyAssignedTickets = async (req, res) => {
  try {
    if (!['staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    const filter = req.user.role === 'admin'
      ? {}
      : { assignedTo: req.user._id }

    const tickets = await Ticket.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      totalTickets: tickets.length,
      tickets
    })
  } catch (error) {
    console.error('Get assigned tickets error:', error)
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET SINGLE TICKET DETAILS
export const getTicketDetails = async (req, res) => {
  try {
    const ticket = await Ticket.findOne({
      ticketId: req.params.ticketId
    })
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      })
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    return res.status(200).json({ success: true, ticket })
  } catch (error) {
    console.error('Get ticket details error:', error)
    return res.status(500).json({ success: false, message: error.message })
  }
}

// UPDATE TICKET STATUS
export const updateTicketStatus = async (req, res) => {
  try {
    if (!['staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    const { status } = req.body

    const allowedStatuses = [
      'Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'
    ]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket status'
      })
    }

    const ticket = await Ticket.findOne({
      ticketId: req.params.ticketId
    })

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      })
    }

    if (!canAccessTicket(ticket, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'You can update only tickets assigned to you.'
      })
    }

    const previousStatus = ticket.status
    ticket.status = status

    if (status === 'Resolved' || status === 'Closed') {
      if (!ticket.resolvedAt) {
        ticket.resolvedAt = new Date()
      }
    } else {
      ticket.resolvedAt = null
    }

    await ticket.save()

    await ticket.populate('createdBy', 'name email')
    await ticket.populate('assignedTo', 'name email')

    await auditLogger({
      action: 'TICKET_STATUS_UPDATED',
      description: `Ticket ${ticket.ticketId} status changed from ${previousStatus} to ${status}.`,
      performedBy: req.user._id,
      targetId: ticket._id,
      targetType: 'Ticket'
    })

    if (ticket.createdBy?._id) {
      await notifyInApp({
        recipient: ticket.createdBy._id,
        ticket: ticket._id,
        title: 'Ticket Status Updated',
        message: `Your ticket ${ticket.ticketId} status has been updated to ${status}.`,
        type: 'STATUS_UPDATED'
      })
    }

    void notifyEmail(
      ticket.createdBy?.email,
      `SupportSphere - Ticket Status Updated (${ticket.ticketId})`,
      `
        <h2>Ticket Status Update</h2>
        <p>Hello ${ticket.createdBy?.name || 'Customer'},</p>
        <p>Your ticket status has been updated to ${status}.</p>
        <p><b>Ticket ID:</b> ${ticket.ticketId}</p>
        <p><b>Title:</b> ${ticket.title}</p>
        <p><b>Current Status:</b> ${ticket.status}</p>
      `
    )

    return res.status(200).json({
      success: true,
      message: 'Ticket status updated successfully',
      ticket
    })
  } catch (error) {
    console.error('Update ticket status error:', error)
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET STAFF MEMBERS
export const getStaffMembers = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can view staff members.'
      })
    }

    const staffMembers = await User.find({
      role: 'staff'
    }).select('name email')

    return res.status(200).json({ success: true, staffMembers })
  } catch (error) {
    console.error('Get staff members error:', error)
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// ASSIGN TICKET TO STAFF
export const assignTicket = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can assign tickets.'
      })
    }

    const { staffId } = req.body

    if (!staffId) {
      return res.status(400).json({
        success: false,
        message: 'Staff ID is required.'
      })
    }

    const staffMember = await User.findOne({
      _id: staffId,
      role: 'staff'
    })

    if (!staffMember) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      })
    }

    const ticket = await Ticket.findOneAndUpdate(
      { ticketId: req.params.ticketId },
      {
        assignedTo: staffId,
        status: 'Assigned'
      },
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      })
    }

    await auditLogger({
      action: 'TICKET_ASSIGNED',
      description: `Ticket ${ticket.ticketId} was assigned to ${ticket.assignedTo?.name || 'staff member'}.`,
      performedBy: req.user._id,
      targetId: ticket._id,
      targetType: 'Ticket'
    })

    if (ticket.assignedTo?._id) {
      await notifyInApp({
        recipient: ticket.assignedTo._id,
        ticket: ticket._id,
        title: 'New Ticket Assigned',
        message: `Ticket ${ticket.ticketId} has been assigned to you: ${ticket.title}.`,
        type: 'TICKET_ASSIGNED'
      })
    }

    void notifyEmail(
      ticket.createdBy?.email,
      `SupportSphere - Staff Assigned (${ticket.ticketId})`,
      `<p>A support staff member has been assigned to ticket ${ticket.ticketId}.</p>`
    )

    void notifyEmail(
      ticket.assignedTo?.email,
      `SupportSphere - New Ticket Assigned (${ticket.ticketId})`,
      `<p>Ticket ${ticket.ticketId} has been assigned to you.</p>`
    )

    return res.status(200).json({
      success: true,
      message: 'Ticket assigned successfully',
      ticket
    })
  } catch (error) {
    console.error('Assign ticket error:', error)
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

// GET SLA OVERVIEW
// ADMIN: ALL ACTIVE TICKETS
// STAFF: ONLY THEIR ASSIGNED ACTIVE TICKETS
export const getSlaOverview = async (req, res) => {
  try {
    if (!['admin', 'staff'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    const now = new Date()

    const filter = {
      status: { $nin: ['Resolved', 'Closed'] }
    }

    if (req.user.role === 'staff') {
      filter.assignedTo = req.user._id
    }

    const tickets = await Ticket.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })

    const responseOverdue = []
    const resolutionOverdue = []
    const onTrack = []
    const notSet = []

    const isValidDate = (value) => {
      if (!value) return false
      const date = new Date(value)
      return !Number.isNaN(date.getTime())
    }

    for (const ticket of tickets) {
      const responseDueAt = isValidDate(ticket.responseDueAt)
        ? new Date(ticket.responseDueAt)
        : null

      const resolutionDueAt = isValidDate(ticket.resolutionDueAt)
        ? new Date(ticket.resolutionDueAt)
        : null

      const firstResponseAt = isValidDate(ticket.firstResponseAt)
        ? new Date(ticket.firstResponseAt)
        : null

      const responseBreached = responseDueAt
        ? firstResponseAt
          ? firstResponseAt.getTime() > responseDueAt.getTime()
          : now.getTime() > responseDueAt.getTime()
        : false

      const resolutionBreached = resolutionDueAt
        ? now.getTime() > resolutionDueAt.getTime()
        : false

      const responseSlaStatus = !responseDueAt
        ? 'Not Set'
        : firstResponseAt
          ? responseBreached ? 'Breached' : 'Met'
          : responseBreached ? 'Breached' : 'On Track'

      const resolutionSlaStatus = !resolutionDueAt
        ? 'Not Set'
        : resolutionBreached ? 'Breached' : 'On Track'

      const hasBothDeadlines = Boolean(responseDueAt && resolutionDueAt)

      const ticketData = {
        ...ticket.toObject(),
        customerName: ticket.createdBy?.name || 'Unknown Customer',
        assignedStaffName: ticket.assignedTo?.name || 'Not Assigned',
        responseBreached,
        resolutionBreached,
        responseSlaStatus,
        resolutionSlaStatus,
        responseRemainingMs: responseDueAt
          ? responseDueAt.getTime() - now.getTime()
          : null,
        resolutionRemainingMs: resolutionDueAt
          ? resolutionDueAt.getTime() - now.getTime()
          : null,
        overallSlaStatus: !hasBothDeadlines
          ? 'Not Set'
          : responseBreached || resolutionBreached
            ? 'Breached'
            : 'On Track'
      }

      if (responseBreached) {
        responseOverdue.push(ticketData)
      }

      if (resolutionBreached) {
        resolutionOverdue.push(ticketData)
      }

      if (
        hasBothDeadlines &&
        !responseBreached &&
        !resolutionBreached
      ) {
        onTrack.push(ticketData)
      }

      if (!hasBothDeadlines) {
        notSet.push(ticketData)
      }
    }

    return res.status(200).json({
      success: true,
      summary: {
        totalActiveTickets: tickets.length,
        responseOverdue: responseOverdue.length,
        resolutionOverdue: resolutionOverdue.length,
        onTrack: onTrack.length,
        notSet: notSet.length
      },
      responseOverdue,
      resolutionOverdue,
      onTrack,
      notSet
    })
  } catch (error) {
    console.error('SLA overview error:', error)

    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}
