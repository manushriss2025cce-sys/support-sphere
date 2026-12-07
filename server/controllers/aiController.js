
import Ticket from '../models/Ticket.js'

export const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message',
      })
    }

    const userMessage = message.trim().toLowerCase()
    let reply = ''

    // CHECK FOR A SPECIFIC TICKET ID
    const ticketIdMatch = message.match(/\bTKT-\d+\b/i)

    if (ticketIdMatch) {
      const ticketId = ticketIdMatch[0].toUpperCase()

      const ticket = await Ticket.findOne({ ticketId })
        .populate('assignedTo', 'name')

      if (!ticket) {
        reply = `I couldn't find a ticket with ID ${ticketId}. Please check the ticket ID and try again.`
      } else if (
        req.user.role === 'customer' &&
        ticket.createdBy.toString() !== req.user._id.toString()
      ) {
        reply = `I couldn't find an accessible ticket with ID ${ticketId}. Please check the ticket ID.`
      } else {
        reply = `Here are the details of your ticket:

Ticket ID: ${ticket.ticketId}
Title: ${ticket.title}
Category: ${ticket.category}
Priority: ${ticket.priority}
Current Status: ${ticket.status}
Assigned Staff: ${ticket.assignedTo?.name || 'Not assigned'}
Created On: ${new Date(ticket.createdAt).toLocaleDateString()}

${
  ['Resolved', 'Closed'].includes(ticket.status)
    ? 'Your ticket has been completed.'
    : 'Your ticket is still being handled by our support team.'
}`
      }
    }

    // SHOW RECENT TICKETS
    else if (
      /\b(my|recent|show|list|check)\b.*\btickets?\b|\btickets?\b.*\b(status|recent|list)\b/i.test(
        userMessage
      )
    ) {
      let filter = {}

      if (req.user.role === 'customer') {
        filter = { createdBy: req.user._id }
      } else if (req.user.role === 'staff') {
        filter = { assignedTo: req.user._id }
      }

      const tickets = await Ticket.find(filter)
        .select('ticketId title status priority createdAt')
        .sort({ createdAt: -1 })
        .limit(5)

      if (tickets.length === 0) {
        reply = 'You currently have no tickets to display.'
      } else {
        reply = 'Here are your latest tickets:\n\n'

        tickets.forEach((ticket, index) => {
          reply += `${index + 1}. ${ticket.ticketId}
Title: ${ticket.title}
Status: ${ticket.status}
Priority: ${ticket.priority}

`
        })

        reply += 'You can ask me about a specific ticket by providing its Ticket ID.'
      }
    }

    // GREETING
    else if (
      /\b(hello|hi|hey)\b/i.test(userMessage)
    ) {
      reply = 'Hello! Welcome to SupportSphere AI. How can I help you today?'
    }

    // TICKET HELP
    else if (userMessage.includes('ticket')) {
      reply = 'I can help you check your ticket status. Please provide your Ticket ID (for example, TKT-1234567890), or ask me to show your recent tickets.'
    }

    // PASSWORD AND LOGIN
    else if (
      userMessage.includes('password') ||
      userMessage.includes('login')
    ) {
      reply = 'If you are having login problems, check your email and password. You can also use the Forgot Password option to reset your password.'
    }

    // PAYMENT
    else if (userMessage.includes('payment')) {
      reply = 'I can help with payment-related issues. Please create a support ticket with the payment details. Do not share your card number or password.'
    }

    // THANK YOU
    else if (userMessage.includes('thank')) {
      reply = 'You are welcome! Let me know if you need any more help.'
    }

    // GENERAL HELP
    else if (userMessage.includes('help')) {
      reply = 'I can assist you with login issues, password problems, ticket status and general support questions. What do you need help with?'
    }

    // DEFAULT RESPONSE
    else {
      reply = 'Thank you for contacting SupportSphere. I could not find an exact answer. Please provide more details or create a support ticket so our support team can assist you.'
    }

    return res.status(200).json({
      success: true,
      reply,
      assistant: 'SupportSphere AI',
    })

  } catch (error) {
    console.error('AI Chat Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again.',
    })
  }
}
