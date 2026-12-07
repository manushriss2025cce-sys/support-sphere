
import cron from 'node-cron'
import Ticket from '../models/Ticket.js'
import User from '../models/User.js'
import Notification from '../models/Notification.js'

const checkSlaBreaches = async () => {
  try {
    const now = new Date()

    const tickets = await Ticket.find({
      status: { $nin: ['Resolved', 'Closed'] }
    })

    const admins = await User.find({
      role: 'admin'
    }).select('_id')

    for (const ticket of tickets) {

      // RESPONSE SLA BREACH
      const responseBreached =
        ticket.responseDueAt &&
        !ticket.firstResponseAt &&
        now > new Date(ticket.responseDueAt)

      if (responseBreached) {
        for (const admin of admins) {
          const alreadyNotified = await Notification.findOne({
            recipient: admin._id,
            ticket: ticket._id,
            type: 'RESPONSE_SLA_BREACHED'
          })

          if (!alreadyNotified) {
            await Notification.create({
              recipient: admin._id,
              ticket: ticket._id,
              title: 'Response SLA Breached',
              message: `Response deadline breached for ticket ${ticket.ticketId}`,
              type: 'RESPONSE_SLA_BREACHED'
            })
          }
        }
      }

      // RESOLUTION SLA BREACH
      const resolutionBreached =
        ticket.resolutionDueAt &&
        now > new Date(ticket.resolutionDueAt)

      if (resolutionBreached && ticket.assignedTo) {
        const alreadyNotified = await Notification.findOne({
          recipient: ticket.assignedTo,
          ticket: ticket._id,
          type: 'RESOLUTION_SLA_BREACHED'
        })

        if (!alreadyNotified) {
          await Notification.create({
            recipient: ticket.assignedTo,
            ticket: ticket._id,
            title: 'Resolution SLA Breached',
            message: `Resolution deadline breached for ticket ${ticket.ticketId}`,
            type: 'RESOLUTION_SLA_BREACHED'
          })
        }
      }
    }

    console.log('SLA monitoring completed')
  } catch (error) {
    console.error('SLA monitoring error:', error.message)
  }
}

// Run every minute
const startSlaMonitor = () => {
  cron.schedule('* * * * *', checkSlaBreaches)
  console.log('SLA monitor scheduled')
}

export default startSlaMonitor
