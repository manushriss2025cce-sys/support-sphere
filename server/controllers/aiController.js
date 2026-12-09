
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

    // SPECIFIC TICKET TRACKING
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
        let nextStep = ''

        if (ticket.status === 'Open' && !ticket.assignedTo) {
          nextStep =
            'Your ticket has not yet been assigned to a support staff member. Our support team needs to review and assign it.'
        } else if (ticket.status === 'Assigned') {
          nextStep =
            `Your ticket has been assigned to ${ticket.assignedTo?.name || 'a support staff member'}. They can now review your issue.`
        } else if (ticket.status === 'In Progress') {
          nextStep =
            'A support staff member is currently working on your issue.'
        } else if (ticket.status === 'Resolved') {
          nextStep =
            'Your ticket has been marked as resolved. Please check whether your issue is fixed.'
        } else if (ticket.status === 'Closed') {
          nextStep =
            'Your ticket is closed. If the issue continues, you can create a new support ticket.'
        } else if (ticket.status === 'Open') {
          nextStep =
            'Your ticket is open and waiting for the support team to review it.'
        }

        reply = `Here are the details of your ticket:

Ticket ID: ${ticket.ticketId}
Title: ${ticket.title}
Category: ${ticket.category}
Priority: ${ticket.priority}
Current Status: ${ticket.status}
Assigned Staff: ${ticket.assignedTo?.name || 'Not assigned'}
Created On: ${new Date(ticket.createdAt).toLocaleDateString()}

${nextStep}`
      }
    }

    // RECENT TICKETS
    else if (
      /\b(my|recent|show|list|check)\b.*\btickets?\b|\btickets?\b.*\b(status|recent|list)\b/i.test(userMessage)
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
    else if (/^(hello|hi|hey)\b/i.test(userMessage)) {
      reply = 'Hello! Welcome to SupportSphere AI. How can I help you today?'
    }

    // PASSWORD AND LOGIN HELP
    else if (
      /\b(password|login|log in|sign in|signin|forgot password|account access)\b/i.test(userMessage)
    ) {
      reply = `I'm sorry you're experiencing login difficulties.

Please try these steps:

1. Check that your registered email address is correct.
2. Make sure your password is entered correctly.
3. If you forgot your password, select "Forgot Password" on the login page.
4. Follow the password reset instructions sent to your registered email.

If the problem continues, you can create a support ticket so our team can investigate. Please do not share your password with anyone.`
    }

    // ORDER TRACKING AND DELIVERY HELP
    else if (
      /\b(order|orders|delivery|deliveries|shipment|shipping|tracking|track|parcel|package)\b/i.test(userMessage)
    ) {
      if (
        /\b(late|delayed|delay|not received|not delivered|missing|lost|where is|cannot track|can't track|unable to track|not tracking)\b/i.test(userMessage)
      ) {
        reply = `I'm sorry you're having trouble with your order.

Please try these steps:

1. Check your order confirmation email for the order ID.
2. Open the order history section of the website or app where you placed the order.
3. Check the latest tracking information and estimated delivery date.
4. If the tracking information is not updating, contact the seller or delivery provider.

If your order is delayed, missing, or still cannot be tracked, please create a support ticket with your order ID and relevant details so our support team can investigate.

Please do not share payment passwords or sensitive card information.`
      } else {
        reply = `I can help with order-related queries.

You can check your order history for the latest order status, tracking information and estimated delivery date.

If you are facing an issue with your order, please describe it or create a support ticket so our team can assist you.`
      }
    }

    // PAYMENT HELP
    else if (/\b(payment|paid|transaction|refund|billing|charged)\b/i.test(userMessage)) {
      reply = 'I can help with payment-related issues. Please create a support ticket with the relevant payment details. Do not share your card number, CVV or password.'
    }

    // THANK YOU
    else if (/\b(thank|thanks)\b/i.test(userMessage)) {
      reply = 'You are welcome! Let me know if you need any more help.'
    }

    // GENERAL HELP
    else if (/\bhelp\b/i.test(userMessage)) {
      reply = 'I can assist you with login issues, password problems, order tracking, delivery queries, ticket status, payment queries and general support questions. What do you need help with?'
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
