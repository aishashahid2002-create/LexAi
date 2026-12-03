import mongoose from 'mongoose'

const clauseSchema = new mongoose.Schema({
  category: { type: String, required: true },
  text: { type: String, required: true },
  explanation: { type: String, required: true },
}, { _id: false })

const riskSchema = new mongoose.Schema({
  level: { type: String, enum: ['low', 'medium', 'high'], required: true },
  text: { type: String, required: true },
  explanation: { type: String, required: true },
}, { _id: false })

const termSchema = new mongoose.Schema({
  term: { type: String, required: true },
  definition: { type: String, required: true },
}, { _id: false })

const generalFeedbackSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  excerpt: { type: String, required: true },
  feedback: { type: String, required: true },
}, { _id: false })

const knowledgeSourceSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  url: { type: String, required: true },
  publisher: { type: String, required: true },
  scopeNote: { type: String, required: true },
}, { _id: false })

const documentSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  originalName: { type: String, required: true, maxlength: 255 },
  format: { type: String, enum: ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx'], required: true },
  size: { type: Number, required: true, max: 10 * 1024 * 1024 },
  extractedText: { type: String, required: true, select: false },
  extractedTextTruncated: { type: Boolean, default: false },
  analysisMode: { type: String, enum: ['ai', 'demo'], default: 'ai' },
  summary: { type: String, required: true },
  clauses: { type: [clauseSchema], default: [] },
  risks: { type: [riskSchema], default: [] },
  terms: { type: [termSchema], default: [] },
  generalFeedback: { type: [generalFeedbackSchema], default: [] },
  knowledgeSources: { type: [knowledgeSourceSchema], default: [] },
  analyzedAt: { type: Date, default: Date.now },
}, { timestamps: true })

export default mongoose.model('Document', documentSchema)
