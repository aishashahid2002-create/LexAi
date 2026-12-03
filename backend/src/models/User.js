import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    trim: true,
    maxlength: 120,
    default: '',
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
  },
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 20,
  },
  role: {
    type: String,
    enum: ['user', 'legal_professional', 'admin'],
    default: 'user',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
    required: true,
  },
  passwordHash: {
    type: String,
    required: true,
    select: false,
  },
}, { timestamps: true })

export default mongoose.model('User', userSchema)
