
import AuditLog from '../models/AuditLog.js'

const auditLogger = async ({
  action,
  description,
  performedBy,
  targetId = null,
  targetType = null
}) => {
  try {
    await AuditLog.create({
      action,
      description,
      performedBy,
      targetId,
      targetType
    })

    console.log(`Audit log saved: ${action}`)
  } catch (error) {
    console.error('Audit logging failed:', error.message)
  }
}

export default auditLogger
