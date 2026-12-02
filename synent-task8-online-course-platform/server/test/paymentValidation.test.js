import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidSSLCOMMERZValidation } from '../src/controllers/paymentController.js';

const enrollment = { paymentAmount: 3500 };
const validResponse = {
  status: 'VALID',
  tran_id: 'course-order-123',
  currency: 'BDT',
  amount: '3500.00',
  risk_level: '0'
};

test('accepts a verified BDT transaction for the exact pending enrollment amount', () => {
  assert.equal(
    isValidSSLCOMMERZValidation(validResponse, enrollment, 'course-order-123'),
    true
  );
});

test('rejects transactions with a mismatched amount, currency, id, status or risk flag', () => {
  for (const changes of [
    { amount: '3499.99' },
    { currency: 'USD' },
    { tran_id: 'another-order' },
    { status: 'FAILED' },
    { risk_level: '1' },
    { risk_level: undefined }
  ]) {
    assert.equal(
      isValidSSLCOMMERZValidation(
        { ...validResponse, ...changes },
        enrollment,
        'course-order-123'
      ),
      false
    );
  }
});
