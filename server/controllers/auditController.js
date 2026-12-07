import AuditLog from '../models/AuditLog.js'

// Get all audit logs (Admin only)
export const getAuditLogs = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      })
    }

    const logs = await AuditLog.find()
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: logs.length,
      logs
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}