import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

const results = {
  success: {
    title: 'Payment confirmed',
    message: 'Your enrollment is active. You can start learning from your dashboard.'
  },
  failed: {
    title: 'Payment not completed',
    message: 'No enrollment was activated. You can return to the course and try again.'
  },
  cancelled: {
    title: 'Checkout cancelled',
    message: 'Your payment was cancelled. You can return to the course whenever you are ready.'
  }
};

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status');
  const result = Object.hasOwn(results, status) ? results[status] : results.failed;

  return (
    <main className="page-center">
      <section>
        <h1>{result.title}</h1>
        <p>{result.message}</p>
        <div className="form-actions">
          <Link className="btn btn-dark" to="/dashboard">Go to dashboard</Link>
          <Link className="btn btn-outline" to="/courses">Browse courses</Link>
        </div>
      </section>
    </main>
  );
}
