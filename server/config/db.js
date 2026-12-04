
import mongoose from 'mongoose'

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    })

    console.log('MongoDB Connected Successfully!')
  } catch (error) {
    console.error('\n--- MONGODB DEBUG DETAILS ---')
    console.error('Error:', error.message)

    if (error.reason?.servers) {
      for (const [address, server] of error.reason.servers) {
        console.error('\nServer:', address)
        console.error('Server error:', server.error?.message || 'No server error details')
      }
    }

    console.error('\nTopology:', error.reason?.type || 'Unknown')
    console.error('-----------------------------')

    process.exit(1)
  }
}
