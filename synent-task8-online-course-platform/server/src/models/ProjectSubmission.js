import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema({
  storageName: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true }
}, { _id: false });

const projectSubmissionSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  attachment: { type: attachmentSchema, default: null },
  link: { type: String, default: '', maxlength: 2048 },
  description: { type: String, default: '', maxlength: 4000 },
  submittedAt: { type: Date, default: Date.now }
}, { timestamps: true });

projectSubmissionSchema.index({ project: 1, student: 1 }, { unique: true });

export default mongoose.model('ProjectSubmission', projectSubmissionSchema);
