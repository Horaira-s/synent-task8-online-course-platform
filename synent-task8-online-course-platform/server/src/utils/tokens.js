import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export const createRawToken = () => crypto.randomBytes(32).toString('hex');
export const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');
export const signAuthToken = user => jwt.sign(
  { id: user._id.toString(), role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);
