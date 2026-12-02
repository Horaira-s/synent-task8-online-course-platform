import crypto from 'crypto';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { sendEmail } from '../utils/email.js';

function getGatewayConfig() {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;
  if (!storeId || !storePassword) {
    const error = new Error('SSLCOMMERZ is not configured. Add SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD to server/.env.');
    error.status = 503;
    throw error;
  }

  const sandbox = process.env.SSLCOMMERZ_SANDBOX !== 'false';
  return {
    storeId,
    storePassword,
    baseUrl: sandbox
      ? 'https://sandbox.sslcommerz.com'
      : 'https://securepay.sslcommerz.com'
  };
}

function getServerUrl() {
  return (process.env.SERVER_URL || `http://localhost:${process.env.PORT || 8080}`).replace(/\/+$/, '');
}

function getClientUrl() {
  return (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
}

async function postForm(url, values) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(values)
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error('SSLCOMMERZ could not process the request. Please try again later.');
    error.status = 502;
    throw error;
  }
  return result;
}

async function validateTransaction(valId, config) {
  const validationUrl = new URL(`${config.baseUrl}/validator/api/validationserverAPI.php`);
  validationUrl.searchParams.set('val_id', valId);
  validationUrl.searchParams.set('store_id', config.storeId);
  validationUrl.searchParams.set('store_passwd', config.storePassword);
  validationUrl.searchParams.set('format', 'json');

  const response = await fetch(validationUrl);
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error('Unable to verify the payment with SSLCOMMERZ. Please contact support if you were charged.');
    error.status = 502;
    throw error;
  }
  return result;
}

export function isValidSSLCOMMERZValidation(validation, enrollment, transactionId) {
  return (
    ['VALID', 'VALIDATED'].includes(validation.status) &&
    validation.tran_id === transactionId &&
    validation.currency === 'BDT' &&
    Math.abs(Number(validation.amount) - enrollment.paymentAmount) < 0.005 &&
    String(validation.risk_level) === '0'
  );
}

async function activateVerifiedPayment(transaction, config) {
  const transactionId = transaction.tran_id;
  const valId = transaction.val_id;
  if (!transactionId || !valId) {
    return { valid: false };
  }

  const enrollment = await Enrollment.findOne({
    sslcommerzTransactionId: transactionId
  }).populate('user', 'name email');
  if (!enrollment) {
    return { valid: false };
  }

  const validation = await validateTransaction(valId, config);
  if (!isValidSSLCOMMERZValidation(validation, enrollment, transactionId)) {
    return { valid: false };
  }

  const activated = await Enrollment.findOneAndUpdate(
    { _id: enrollment._id, paymentStatus: { $ne: 'paid' } },
    {
      $set: {
        paymentStatus: 'paid',
        paymentProvider: 'sslcommerz',
        sslcommerzValidationId: valId
      }
    },
    { new: true }
  ).populate('course');

  if (activated) {
    if (enrollment.user?.email) {
      try {
        await sendEmail({
          to: enrollment.user.email,
          subject: `You're enrolled in ${activated.course?.title || 'your course'}`,
          html: `<p>Hi ${enrollment.user.name},</p><p>Your payment is confirmed. You can now access ${activated.course?.title || 'your course'} from your dashboard.</p>`
        });
      } catch (error) {
        console.error('Enrollment confirmation email failed after payment verification:', error);
      }
    }
  }

  return { valid: true };
}

function redirectToResult(res, status) {
  return res.redirect(`${getClientUrl()}/payment/result?status=${status}`);
}

export async function createOrder(req, res, next) {
  try {
    const course = await Course.findById(req.body.courseId);
    if (!course || !course.published) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const existing = await Enrollment.findOne({
      user: req.user._id,
      course: course._id
    });
    if (existing && ['paid', 'free'].includes(existing.paymentStatus)) {
      return res.status(409).json({ message: 'You are already enrolled in this course.' });
    }

    if (course.price === 0) {
      const enrollment = await Enrollment.findOneAndUpdate(
        { user: req.user._id, course: course._id },
        { $set: { paymentStatus: 'free', paymentProvider: 'free', paymentAmount: 0 } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      return res.json({ free: true, enrollment, message: 'You are enrolled successfully.' });
    }
    if (course.price < 10) {
      return res.status(400).json({ message: 'Paid course prices must be at least ৳10 for SSLCOMMERZ checkout.' });
    }
    const phone = String(req.body.phone || '').replace(/[\s()-]/g, '');
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(phone)) {
      return res.status(400).json({ message: 'Enter a valid Bangladesh mobile number to continue to checkout.' });
    }

    const config = getGatewayConfig();
    const transactionId = crypto.randomBytes(12).toString('hex');
    const enrollment = await Enrollment.findOneAndUpdate(
      { user: req.user._id, course: course._id },
      {
        $set: {
          paymentStatus: 'pending',
          paymentProvider: 'sslcommerz',
          paymentAmount: course.price,
          sslcommerzTransactionId: transactionId,
          sslcommerzValidationId: undefined
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const callbackBase = `${getServerUrl()}/api/payments/sslcommerz`;
    let gatewayResponse;
    try {
      gatewayResponse = await postForm(`${config.baseUrl}/gwprocess/v4/api.php`, {
        store_id: config.storeId,
        store_passwd: config.storePassword,
        total_amount: course.price.toFixed(2),
        currency: 'BDT',
        tran_id: transactionId,
        success_url: `${callbackBase}/success`,
        fail_url: `${callbackBase}/fail`,
        cancel_url: `${callbackBase}/cancel`,
        ipn_url: `${callbackBase}/ipn`,
        product_category: course.category.slice(0, 50),
        product_name: course.title.slice(0, 255),
        product_profile: 'general',
        shipping_method: 'NO',
        num_of_item: '1',
        cus_name: req.user.name.slice(0, 50),
        cus_email: req.user.email.slice(0, 50),
        cus_phone: phone,
        cus_add1: 'Online course',
        cus_city: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh'
      });
    } catch (error) {
      await Enrollment.updateOne(
        { _id: enrollment._id, paymentStatus: 'pending' },
        { $set: { paymentStatus: 'failed' } }
      );
      throw error;
    }

    let redirectUrl;
    try {
      redirectUrl = new URL(gatewayResponse.GatewayPageURL);
    } catch {
      redirectUrl = null;
    }
    if (
      gatewayResponse.status !== 'SUCCESS' ||
      !redirectUrl ||
      !['sandbox.sslcommerz.com', 'securepay.sslcommerz.com'].includes(redirectUrl.hostname)
    ) {
      await Enrollment.updateOne(
        { _id: enrollment._id, paymentStatus: 'pending' },
        { $set: { paymentStatus: 'failed' } }
      );
      const error = new Error('SSLCOMMERZ did not create a checkout session. Please try again later.');
      error.status = 502;
      throw error;
    }

    res.json({
      redirectUrl: redirectUrl.toString(),
      course: { id: course._id, title: course.title, price: course.price, currency: 'BDT' }
    });
  } catch (error) {
    next(error);
  }
}

export async function paymentSuccess(req, res, next) {
  try {
    const result = await activateVerifiedPayment(req.body, getGatewayConfig());
    if (!result.valid) {
      return redirectToResult(res, 'failed');
    }
    return redirectToResult(res, 'success');
  } catch (error) {
    next(error);
  }
}

export async function paymentNotification(req, res, next) {
  try {
    const result = await activateVerifiedPayment(req.body, getGatewayConfig());
    if (!result.valid) {
      return res.status(400).send('Payment notification could not be verified.');
    }
    return res.status(200).send('OK');
  } catch (error) {
    next(error);
  }
}

export async function paymentFailure(req, res, next) {
  try {
    await Enrollment.updateOne(
      {
        sslcommerzTransactionId: req.body.tran_id,
        paymentStatus: 'pending'
      },
      { $set: { paymentStatus: 'failed' } }
    );
    return redirectToResult(res, 'failed');
  } catch (error) {
    next(error);
  }
}

export async function paymentCancellation(req, res, next) {
  try {
    await Enrollment.updateOne(
      {
        sslcommerzTransactionId: req.body.tran_id,
        paymentStatus: 'pending'
      },
      { $set: { paymentStatus: 'cancelled' } }
    );
    return redirectToResult(res, 'cancelled');
  } catch (error) {
    next(error);
  }
}
