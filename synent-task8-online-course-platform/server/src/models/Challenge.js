import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema({
  storageName: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true }
}, { _id: false });

const challengeSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, default: '', maxlength: 4000 },
  attachment: { type: attachmentSchema, default: null },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' }
}, { timestamps: true });

export default mongoose.model('Challenge', challengeSchema);
