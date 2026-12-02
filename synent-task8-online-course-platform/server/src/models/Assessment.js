import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema({
  storageName: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true }
}, { _id: false });

const assessmentSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  type: { type: String, enum: ['assignment', 'quiz'], required: true },
  description: { type: String, default: '', maxlength: 2000 },
  dueDate: { type: Date, default: null },
  attachment: { type: attachmentSchema, default: null }
}, { timestamps: true });

export default mongoose.model('Assessment', assessmentSchema);
