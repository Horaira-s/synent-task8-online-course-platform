import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, required: true, maxlength: 4000 },
  instructions: { type: String, default: '', maxlength: 8000 }
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
