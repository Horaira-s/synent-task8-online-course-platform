import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

await connectDB();
const name = process.env.ADMIN_NAME || 'Platform Admin';
const email = process.env.ADMIN_EMAIL?.toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 12) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in server/.env.');
  process.exit(1);
}
let user = await User.findOne({ email });
if (user) {
  user.role = 'admin';
  user.isVerified = true;
  user.password = password;
  await user.save();
} else {
  user = await User.create({ name, email, password, role: 'admin', isVerified: true });
}
console.log(`Admin account ready: ${user.email}`);
await mongoose.disconnect();
