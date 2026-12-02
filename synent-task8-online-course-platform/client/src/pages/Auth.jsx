
import React, { useEffect, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router-dom';

import {
  ArrowRight,
  GraduationCap
} from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

import { api } from '../api';
import { useAuth } from '../context/AuthContext';

// ==========================================
// LOGIN AND REGISTRATION
// ==========================================

export function AuthPage({ mode }) {
  const isRegister = mode === 'register';

  const { login, googleLogin, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [message, setMessage] = useState(
    location.state?.registrationMessage || ''
  );
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const googleButtonWidth = Math.max(
    120,
    Math.min(368, window.innerWidth - 80)
  );

  const update = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError('');
    setInfo('');
    setMessage('');

    try {
      if (isRegister) {
        const data = await register(form);
        navigate('/login', {
          replace: true,
          state: {
            registrationMessage:
              data.message || 'Account created successfully. Please sign in.'
          }
        });
      } else {
        await login({
          email: form.email,
          password: form.password
        });

        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const continueWithGoogle = async ({ credential }) => {
    if (!credential) {
      setError('Google did not return a sign-in credential. Please try again.');
      return;
    }

    setBusy(true);
    setError('');
    setInfo('');
    setMessage('');

    try {
      await googleLogin(credential);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Google sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">

        <div className="auth-icon">
          <GraduationCap />
        </div>

        <div className="eyebrow dark">
          {isRegister
            ? 'START YOUR LEARNING JOURNEY'
            : 'WELCOME BACK'}
        </div>

        <h1>
          {isRegister
            ? 'Create your account'
            : 'Sign in to Nexa'}
        </h1>

        <p>
          {isRegister
            ? 'A little progress every day adds up.'
            : 'Your next lesson is waiting for you.'}
        </p>

        <div className="google-login">
          {googleClientId ? (
            <GoogleLogin
              onSuccess={continueWithGoogle}
              onError={() => setError('Google sign-in failed. Please try again.')}
              text={isRegister ? 'signup_with' : 'continue_with'}
              shape="rect"
              width={googleButtonWidth}
              theme="outline"
            />
          ) : (
            <button
              type="button"
              className="google-login-setup"
              onClick={() => {
                setError('');
                setInfo(
                  'Google sign-in needs a Google OAuth client ID configured in client/.env and server/.env.'
                );
              }}
            >
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#4285F4" d="M43.6 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11c-.5 2.7-2 4.9-4.3 6.4v5.3h7c4.1-3.8 5.9-9.4 5.9-15.7z"/>
                <path fill="#34A853" d="M24 44c5.9 0 10.8-2 14.4-5.3l-7-5.3c-1.9 1.3-4.3 2-7.4 2-5.7 0-10.5-3.8-12.2-9H4.6v5.5C8.2 39 15.5 44 24 44z"/>
                <path fill="#FBBC05" d="M11.8 26.4a12 12 0 0 1 0-7.7v-5.5H4.6a20 20 0 0 0 0 18.7l7.2-5.5z"/>
                <path fill="#EA4335" d="M24 9.7c3.2 0 6.1 1.1 8.3 3.3l6.2-6.2C34.8 3.5 29.9 1 24 1 15.5 1 8.2 6 4.6 13.2l7.2 5.5c1.7-5.2 6.5-9 12.2-9z"/>
              </svg>
              {isRegister ? 'Sign up with Google' : 'Continue with Google'}
            </button>
          )}
        </div>
        <div className="auth-divider"><span>OR</span></div>

        <form onSubmit={submit} className="auth-form">

          {isRegister && (
            <label>
              Full name
              <input
                type="text"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={update}
                required
                minLength={2}
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={update}
              required
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={form.password}
              onChange={update}
              required
              minLength={8}
              placeholder="At least 8 characters"
            />
          </label>

          {!isRegister && (
            <Link
              className="forgot-link"
              to="/forgot-password"
            >
              Forgot password?
            </Link>
          )}

          <button
            type="submit"
            className="btn btn-dark full"
            disabled={busy}
          >
            {busy
              ? 'Please wait...'
              : isRegister
                ? 'Create account'
                : 'Sign in'}

            <ArrowRight size={16} />
          </button>

        </form>

        {error && (
          <div className="notice error">
            {error}
          </div>
        )}

        {message && (
          <div className="notice success">
            {message}
          </div>
        )}

        {info && (
          <div className="notice info" role="status">
            {info}
          </div>
        )}

        <div className="auth-switch">
          {isRegister
            ? 'Already have an account?'
            : 'New to Nexa Academy?'}

          {' '}

          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </div>

      </div>
    </main>
  );
}

// ==========================================
// FORGOT PASSWORD
// ==========================================

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    try {
      const data = await api('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });

      setMessage(data.message || 'Password reset request submitted.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <SimpleAuth
      title="Reset your password"
      subtitle="We’ll send a password reset link if your account exists."
      onSubmit={submit}
      error={error}
      message={message}
    >
      <label>
        Email address
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </label>

      <button type="submit" className="btn btn-dark full">
        Send reset link
      </button>
    </SimpleAuth>
  );
}

// ==========================================
// RESET PASSWORD
// ==========================================

export function ResetPassword() {
  const [params] = useSearchParams();

  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    try {
      const data = await api('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token: params.get('token'),
          password
        })
      });

      setMessage(data.message || 'Password updated successfully.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <SimpleAuth
      title="Choose a new password"
      subtitle="Use at least 8 characters."
      onSubmit={submit}
      error={error}
      message={message}
    >
      <label>
        New password
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      <button type="submit" className="btn btn-dark full">
        Update password
      </button>
    </SimpleAuth>
  );
}

// ==========================================
// REUSABLE AUTHENTICATION COMPONENT
// ==========================================

function SimpleAuth({
  title,
  subtitle,
  onSubmit,
  error,
  message,
  children
}) {
  return (
    <main className="auth-page">
      <div className="auth-card">

        <div className="eyebrow dark">
          ACCOUNT SUPPORT
        </div>

        <h1>{title}</h1>
        <p>{subtitle}</p>

        <form className="auth-form" onSubmit={onSubmit}>
          {children}
        </form>

        {error && (
          <div className="notice error">
            {error}
          </div>
        )}

        {message && (
          <div className="notice success">
            {message}
          </div>
        )}

        <div className="auth-switch">
          <Link to="/login">
            Back to sign in
          </Link>
        </div>

      </div>
    </main>
  );
}

// ==========================================
// EMAIL VERIFICATION
// ==========================================

export function VerifyEmail() {
  const [params] = useSearchParams();

  const [message, setMessage] = useState(
    'Verifying your email...'
  );

  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    api(
      `/auth/verify-email?token=${encodeURIComponent(
        params.get('token') || ''
      )}`
    )
      .then((data) => {
        if (mounted) {
          setMessage(data.message || 'Email verified successfully.');
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message);
        }
      });

    return () => {
      mounted = false;
    };
  }, [params]);

  return (
    <main className="auth-page">
      <div className="auth-card">

        <h1>Email verification</h1>

        <p>{message}</p>

        {error && (
          <div className="notice error">
            {error}
          </div>
        )}

        <Link
          className="btn btn-dark full"
          to="/login"
        >
          Continue to sign in
        </Link>

      </div>
    </main>
  );
}
