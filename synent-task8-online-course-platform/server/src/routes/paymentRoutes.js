import { Router } from 'express';
import {
  createOrder,
  paymentCancellation,
  paymentFailure,
  paymentNotification,
  paymentSuccess
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.post('/create-order', protect, createOrder);
router.post('/sslcommerz/success', paymentSuccess);
router.post('/sslcommerz/fail', paymentFailure);
router.post('/sslcommerz/cancel', paymentCancellation);
router.post('/sslcommerz/ipn', paymentNotification);
export default router;
