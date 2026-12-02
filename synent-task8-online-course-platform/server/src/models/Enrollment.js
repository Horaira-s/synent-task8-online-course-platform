import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'free', 'failed', 'cancelled'], default: 'pending' },
  paymentProvider: { type: String, default: 'sslcommerz' },
  paymentAmount: { type: Number, default: 0 },
  sslcommerzTransactionId: { type: String, unique: true, sparse: true },
  sslcommerzValidationId: String,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
  enrolledAt: { type: Date, default: Date.now }
}, { timestamps: true });

enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });
export default mongoose.model('Enrollment', enrollmentSchema);
