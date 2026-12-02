import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  videoUrl: { type: String, default: '' },
  duration: { type: String, default: '10 min' }
});

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  lessons: [lessonSchema]
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  subtitle: { type: String, default: '' },
  description: { type: String, required: true },
  category: { type: String, default: 'Development' },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  price: { type: Number, default: 0, min: 0 },
  thumbnail: { type: String, default: '' },
  instructor: { type: String, default: 'Nexa Academy' },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  published: { type: Boolean, default: true },
  modules: [moduleSchema]
}, { timestamps: true });

export default mongoose.model('Course', courseSchema);
