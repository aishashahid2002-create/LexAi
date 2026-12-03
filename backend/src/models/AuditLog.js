import mongoose from 'mongoose'

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  action: { type: String, required: true, maxlength: 80 },
  targetType: { type: String, default: '', maxlength: 40 },
  targetId: { type: String, default: '', maxlength: 100 },
  details: { type: String, default: '', maxlength: 500 },
  ipAddress: { type: String, default: '', maxlength: 80 },
}, { timestamps: true })

export default mongoose.model('AuditLog', auditLogSchema)
