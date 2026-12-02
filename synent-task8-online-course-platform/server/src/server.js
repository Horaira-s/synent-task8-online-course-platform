
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import { seedCoursesIfEmpty } from './data/seedCourses.js';

import authRoutes from './routes/authRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import enrollmentRoutes from './routes/enrollmentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';

import { notFound, errorHandler } from './middleware/errors.js';

const app = express();

// ======================================
// NEXA ACADEMY - CORS CONFIGURATION
// ======================================

const allowedOrigins = [
  'http://192.168.0.110:5173',
  'http://192.168.0.110:5174',

  'http://172.22.64.1:5173',
  'http://172.22.64.1:5174',

  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:4173',

  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:4173'
];

function isAllowedLocalDevOrigin(origin) {
  try {
    const url = new URL(origin);
    if (url.protocol !== 'http:' || !['5173', '5174', '4173'].includes(url.port)) {
      return false;
    }

    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      return true;
    }

    const octets = url.hostname.split('.').map(Number);
    if (
      octets.length !== 4 ||
      octets.some(octet => !Number.isInteger(octet) || octet < 0 || octet > 255)
    ) {
      return false;
    }

    const [first, second] = octets;
    return first === 10 ||
      (first === 172 && second >= 16 && second <= 31) ||
      (first === 192 && second === 168);
  } catch {
    return false;
  }
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || isAllowedLocalDevOrigin(origin)) {
      return callback(null, true);
    }

    console.error('CORS blocked this origin:', origin);

    return callback(
      new Error(`CORS blocked this origin: ${origin}`)
    );
  },

  credentials: true,

  methods: [
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS'
  ],

  allowedHeaders: [
    'Content-Type',
    'Authorization'
  ]
}));

// ======================================
// BODY PARSING MIDDLEWARE
// ======================================

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ======================================
// API HEALTH CHECK
// ======================================

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Nexa Academy API',
    database: 'connected',
    message: 'Backend server is running successfully.'
  });
});

// ======================================
// AUTHENTICATION ROUTES
// ======================================

app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  }),
  authRoutes
);

// ======================================
// GENERAL API RATE LIMITER
// ======================================

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  })
);

// ======================================
// APPLICATION ROUTES
// ======================================

app.use('/api/courses', courseRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/admin', adminRoutes);

// ======================================
// ERROR HANDLING
// ======================================

app.use(notFound);
app.use(errorHandler);

// ======================================
// START SERVER
// ======================================

const PORT = Number(process.env.PORT || 8080);

async function startServer() {
  try {
    await connectDB();

    console.log('MongoDB connected successfully.');

    await seedCoursesIfEmpty();

    app.listen(PORT, '0.0.0.0', () => {
      console.log('');
      console.log('====================================');
      console.log('       NEXA ACADEMY API SERVER');
      console.log('====================================');
      console.log(`API: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log('Database: Connected');
      console.log('CORS: Configured');
      console.log('====================================');
      console.log('');
    });

  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
}

startServer();
