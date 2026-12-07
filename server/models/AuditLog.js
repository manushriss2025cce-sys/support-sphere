import mongoose from 'mongoose'

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    targetType: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
)

const AuditLog = mongoose.model('AuditLog', auditLogSchema)

export default AuditLog