import mongoose from 'mongoose'

const professionalQuestionSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  professional: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  document: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', default: null },
  question: { type: String, required: true, maxlength: 4000 },
  answer: { type: String, default: '', maxlength: 12000 },
  status: { type: String, enum: ['open', 'answered'], default: 'open', index: true },
}, { timestamps: true })

export default mongoose.model('ProfessionalQuestion', professionalQuestionSchema)
