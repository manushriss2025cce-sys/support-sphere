import mongoose from 'mongoose'

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    phone: {
      type: String,
      default: ''
    },
    bio: {
      type: String,
      default: ''
    },
    department: {
      type: String,
      default: ''
    },
    designation: {
      type: String,
      default: ''
    },
    location: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
)

const Profile = mongoose.model('Profile', profileSchema)

export default Profile