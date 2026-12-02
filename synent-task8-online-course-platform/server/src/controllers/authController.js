
import User from '../models/User.js';
import { OAuth2Client } from 'google-auth-library';
import {
  createRawToken,
  hashToken,
  signAuthToken
} from '../utils/tokens.js';
import { sendEmail } from '../utils/email.js';

const CLIENT_URL =
  process.env.CLIENT_URL || 'http://127.0.0.1:5174';
const googleClient = new OAuth2Client();

const publicUser = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified
});

// REGISTER
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Name, email and password are required.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      });
    }

    const rawToken = createRawToken();

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      verificationTokenHash: hashToken(rawToken),
      verificationTokenExpires: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      )
    });

    const verificationURL =
      `${CLIENT_URL}/verify-email?token=${rawToken}`;

    let emailSent = true;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Verify your Nexa Academy account',
        html: `
          <h2>Welcome to Nexa Academy!</h2>
          <p>Hello ${user.name},</p>
          <p>Thank you for registering.</p>
          <p>Please verify your email address using the link below:</p>
          <a href="${verificationURL}">Verify Email Address</a>
          <p>This link expires in 24 hours.</p>
        `
      });
    } catch (emailError) {
      emailSent = false;
      console.error(
        'Registration email could not be sent:',
        emailError.message
      );
    }

    return res.status(201).json({
      message: emailSent
        ? 'Account created successfully. Check your email for the verification link. You can sign in while testing locally.'
        : 'Your account was created, but the verification email could not be sent. Please check the server email configuration.',
      user: publicUser(user)
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      });
    }

    next(error);
  }
}

// VERIFY EMAIL
export async function verifyEmail(req, res, next) {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        message: 'Verification token is required.'
      });
    }

    const user = await User.findOne({
      verificationTokenHash: hashToken(token),
      verificationTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        message: 'This verification link is invalid or expired.'
      });
    }

    user.isVerified = true;
    user.verificationTokenHash = undefined;
    user.verificationTokenExpires = undefined;

    await user.save();

    return res.json({
      message: 'Email verified successfully. You can now sign in.'
    });

  } catch (error) {
    next(error);
  }
}

// LOGIN
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select('+password');

    if (!user || !user.password || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: 'Incorrect email or password.'
      });
    }

    const token = signAuthToken(user);

    return res.json({
      token,
      user: publicUser(user)
    });

  } catch (error) {
    next(error);
  }
}

// GOOGLE SIGN-IN AND REGISTRATION
export async function googleLogin(req, res, next) {
  const { credential } = req.body || {};

  if (typeof credential !== 'string' || !credential.trim() || credential.length > 16384) {
    return res.status(400).json({
      message: 'A valid Google credential is required.'
    });
  }

  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(503).json({
      message: 'Google sign-in is not configured on the server.'
    });
  }

  let payload;

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    payload = ticket.getPayload();
  } catch (error) {
    console.error('Google credential verification failed:', error.message);
    return res.status(401).json({
      message: 'Google sign-in could not be verified. Please try again.'
    });
  }

  if (
    !payload?.sub ||
    !payload.email ||
    payload.email_verified !== true
  ) {
    return res.status(401).json({
      message: 'Google must verify your email address before you can sign in.'
    });
  }

  try {
    const email = payload.email.toLowerCase().trim();
    let user = await User.findOne({ googleId: payload.sub });

    if (!user) {
      user = await User.findOne({ email });

      if (user && user.googleId && user.googleId !== payload.sub) {
        return res.status(409).json({
          message: 'This email is already linked to a different Google account.'
        });
      }

      if (user) {
        user.googleId = payload.sub;
        user.isVerified = true;
        await user.save();
      } else {
        user = await User.create({
          name: (payload.name || email.split('@')[0]).trim().slice(0, 80),
          email,
          googleId: payload.sub,
          isVerified: true
        });
      }
    }

    return res.json({
      token: signAuthToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'An account with this Google account already exists.'
      });
    }

    next(error);
  }
}

// CURRENT USER
export async function me(req, res) {
  return res.json({
    user: publicUser(req.user)
  });
}

// FORGOT PASSWORD
export async function forgotPassword(req, res, next) {
  try {
    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.toLowerCase().trim()
        : '';

    if (!email) {
      return res.status(400).json({
        message: 'Email is required.'
      });
    }

    const user = await User.findOne({ email });

    if (user) {
      const rawToken = createRawToken();

      user.resetTokenHash = hashToken(rawToken);
      user.resetTokenExpires = new Date(
        Date.now() + 60 * 60 * 1000
      );

      await user.save();

      const resetURL =
        `${CLIENT_URL}/reset-password?token=${rawToken}`;

      await sendEmail({
        to: user.email,
        subject: 'Reset your Nexa Academy password',
        html: `
          <h2>Password Reset</h2>
          <p>Hello ${user.name},</p>
          <p>Use the link below to reset your password:</p>
          <a href="${resetURL}">Reset Password</a>
          <p>This link expires in one hour.</p>
        `
      });
    }

    return res.json({
      message: 'If an account exists for that email, a reset link has been sent.'
    });

  } catch (error) {
    next(error);
  }
}

// RESET PASSWORD
export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body || {};

    if (
      typeof token !== 'string' ||
      typeof password !== 'string' ||
      !token ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: 'A valid token and password of at least 8 characters are required.'
      });
    }

    const user = await User.findOne({
      resetTokenHash: hashToken(token),
      resetTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        message: 'This reset link is invalid or expired.'
      });
    }

    user.password = password;
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;

    await user.save();

    return res.json({
      message: 'Password updated successfully. Please sign in.'
    });

  } catch (error) {
    next(error);
  }
}
