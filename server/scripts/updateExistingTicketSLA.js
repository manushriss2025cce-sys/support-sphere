
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Ticket from '../models/Ticket.js'

dotenv.config()

const SLA_HOURS = {
  High: { response: 1, resolution: 8 },
  Medium: { response: 4, resolution: 24 },
  Low: { response: 8, resolution: 72 },
}

const updateExistingTicketSLA = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    console.log('MongoDB connected')

    const tickets = await Ticket.find({
      $or: [
        { responseDueAt: null },
        { resolutionDueAt: null },
      ],
    })

    console.log(`Found ${tickets.length} tickets to update`)

    let updated = 0

    for (const ticket of tickets) {
      const hours = SLA_HOURS[ticket.priority] || SLA_HOURS.Medium
      const createdAt = new Date(ticket.createdAt)

      ticket.responseDueAt = new Date(
        createdAt.getTime() + hours.response * 60 * 60 * 1000
      )

      ticket.resolutionDueAt = new Date(
        createdAt.getTime() + hours.resolution * 60 * 60 * 1000
      )

      await ticket.save()
      updated++
    }

    console.log(`Successfully updated ${updated} tickets`)
  } catch (error) {
    console.error('SLA migration error:', error.message)
  } finally {
    await mongoose.disconnect()
  }
}

updateExistingTicketSLA()
Get-ChildItem -Force -Name .gitignore, server/.gitignore, client/.gitignore