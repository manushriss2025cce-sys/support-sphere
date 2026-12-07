
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Authentication required',
      })
    }

    const token = authHeader.split(' ')[1]

    
console.log('JWT secret loaded:', Boolean(process.env.JWT_SECRET))
console.log('Token received:', Boolean(token))

const decoded = jwt.verify(token, process.env.JWT_SECRET)

console.log('Decoded user ID:', decoded.id)
    const user = await User.findById(decoded.id).select('-password')

    if (!user) {
      return res.status(401).json({
        message: 'User not found',
      })
    }

    req.user = user
    next()
 } catch (error) {
  console.log('JWT verification error:', error.name)
  console.log('JWT error message:', error.message)

  return res.status(401).json({
    message: 'Invalid or expired token',
  })
}
}

export default authMiddleware
