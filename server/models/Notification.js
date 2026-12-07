
import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
      default: null
    },

    title: {
      type: String,
      required: true
    },

    message: {
      type: String,
      required: true
    },

    type: {
      type: String,
      enum: [
        'TICKET_CREATED',
        'TICKET_ASSIGNED',
        'STATUS_UPDATED',
        'RESPONSE_SLA_BREACHED',
        'RESOLUTION_SLA_BREACHED',
        'HUMAN_ESCALATION'
      ],
      required: true
    },

    isRead: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
)

notificationSchema.index({
  recipient: 1,
  isRead: 1,
  createdAt: -1
})

const Notification = mongoose.model(
  'Notification',
  notificationSchema
)

export default Notification
