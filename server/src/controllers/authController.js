import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { PendingRegistration } from '../models/PendingRegistration.js';
import { Document } from '../models/Document.js';
import { Dataset } from '../models/Dataset.js';
import { History } from '../models/History.js';
import { Quiz } from '../models/Quiz.js';
import { successResponse, errorResponse } from '../utils/responseWrapper.js';
import { logActivity } from '../services/loggerService.js';
import { sendRegistrationEmail, sendRegistrationOtpEmail, sendPasswordResetOtpEmail } from '../services/mailService.js';
import { getJwtSecret } from '../utils/jwt.js';
import { deleteGuestAccountAndData, isGuestEmail } from '../utils/guestCleanup.js';

const hashOtp = (otp) => crypto.createHash('sha256').update(String(otp)).digest('hex');

const JWT_EXPIRES_IN = '7d';

/**
 * Generate JWT token
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * @route   POST /api/auth/register/send-otp
 * @desc    Send a 6-digit OTP to email before completing registration
 * @access  Public
 */
export const sendRegisterOtp = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return errorResponse(res, 'Please provide name, email, and password', 400);
    }

    if (password.length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters long', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return errorResponse(res, 'An account with this email already exists', 409);
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await PendingRegistration.findOneAndUpdate(
      { email: normalizedEmail },
      { email: normalizedEmail, otpHash, expiresAt },
      { upsert: true, new: true }
    );

    try {
      await sendRegistrationOtpEmail({
        to: normalizedEmail,
        name: name.trim(),
        otp,
      });
    } catch (mailErr) {
      await PendingRegistration.deleteOne({ email: normalizedEmail });
      console.error('[Auth Register SendOTP Mail Error]:', mailErr);
      return errorResponse(res, 'Failed to send verification OTP. Please try again.', 500, mailErr);
    }

    return successResponse(res, null, 'Verification OTP sent to your email address.');
  } catch (error) {
    console.error('[Auth SendRegisterOtp Error]:', error);
    return errorResponse(res, error.message || 'Failed to send registration OTP', 500, error);
  }
};

/**
 * @route   POST /api/auth/register
 * @desc    Verify OTP and register a new user account
 * @access  Public
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, otp, preferredLanguage, theme } = req.body;

    // Validation
    if (!name || !email || !password) {
      return errorResponse(res, 'Please provide name, email, and password', 400);
    }

    if (password.length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters long', 400);
    }

    if (!otp || String(otp).trim().length !== 6) {
      return errorResponse(res, 'Please enter the 6-digit OTP sent to your email', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check duplicate
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return errorResponse(res, 'An account with this email already exists', 409);
    }

    // Verify OTP
    const pending = await PendingRegistration.findOne({ email: normalizedEmail });
    if (!pending || pending.expiresAt.getTime() < Date.now()) {
      if (pending) {
        await PendingRegistration.deleteOne({ email: normalizedEmail });
      }
      return errorResponse(res, 'OTP has expired or was not requested. Please request a new OTP.', 400);
    }

    if (hashOtp(String(otp).trim()) !== pending.otpHash) {
      return errorResponse(res, 'Invalid OTP. Please check and try again.', 400);
    }

    // Create user
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      preferredLanguage: preferredLanguage && ['en', 'gu', 'hi'].includes(preferredLanguage) ? preferredLanguage : 'en',
      theme: theme && ['dark', 'light'].includes(theme) ? theme : 'dark',
    });

    await PendingRegistration.deleteOne({ email: normalizedEmail });

    const token = generateToken(newUser);

    await logActivity({
      userId: newUser._id,
      userEmail: newUser.email,
      action: 'USER_REGISTER',
      module: 'auth',
      details: `New account registered: ${newUser.name}`,
      ipAddress: req.ip || '127.0.0.1',
    });

    let emailSent = false;
    try {
      await sendRegistrationEmail({ to: newUser.email, name: newUser.name });
      emailSent = true;
    } catch (mailErr) {
      console.error('[Auth Register Mail Error]:', mailErr.message || mailErr);
    }

    return successResponse(
      res,
      {
        user: newUser.toJSON(),
        token,
        emailSent,
      },
      'User registered successfully',
      201
    );
  } catch (error) {
    console.error('[Auth Register Error]:', error);
    return errorResponse(res, error.message || 'Registration failed', 500, error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user credentials & issue JWT
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Please provide both email and password', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    const token = generateToken(user);

    await logActivity({
      userId: user._id,
      userEmail: user.email,
      action: 'USER_LOGIN',
      module: 'auth',
      details: `User logged in`,
      ipAddress: req.ip || '127.0.0.1',
    });

    return successResponse(
      res,
      {
        user: user.toJSON(),
        token,
      },
      'Logged in successfully'
    );
  } catch (error) {
    console.error('[Auth Login Error]:', error);
    return errorResponse(res, error.message || 'Login failed', 500, error);
  }
};

/**
 * @route   POST /api/auth/guest
 * @desc    Generate guest session token with temporary user profile
 * @access  Public
 */
export const guestLogin = async (req, res) => {
  try {
    // If client passes a previous guest token, clean up that old guest account & its data first
    const previousGuestToken = req.body?.previousGuestToken;
    if (previousGuestToken && typeof previousGuestToken === 'string' && !previousGuestToken.startsWith('guest_demo_token')) {
      try {
        const decoded = jwt.verify(previousGuestToken, getJwtSecret());
        if (decoded?.id && isGuestEmail(decoded?.email)) {
          await deleteGuestAccountAndData(decoded.id);
        }
      } catch (_) {
        // Expired or invalid previous token — safe to ignore
      }
    }

    // Create an isolated guest account per session so concurrent guests do not wipe each other's data
    const guestId = crypto.randomUUID().slice(0, 12);
    const guestEmail = `guest_${guestId}@docify.demo`;
    const guestPassword = crypto.randomBytes(24).toString('hex');

    const user = await User.create({
      name: 'Guest Explorer',
      email: guestEmail,
      password: guestPassword,
      role: 'user',
      preferredLanguage: 'en',
      theme: 'dark',
    });

    const token = generateToken(user);

    await logActivity({
      userId: user._id,
      userEmail: user.email,
      action: 'USER_LOGIN',
      module: 'auth',
      details: `User logged in`,
      ipAddress: req.ip || '127.0.0.1',
    });

    return successResponse(
      res,
      {
        user: { ...user.toJSON(), isGuest: true },
        token,
      },
      'Guest session established successfully'
    );
  } catch (error) {
    console.error('[Auth GuestLogin Error]:', error);
    return errorResponse(res, error.message || 'Guest session initialization failed', 500, error);
  }
};

/**
 * @route   POST /api/auth/guest/cleanup  (also DELETE /api/auth/guest)
 * @desc    Permanently delete a guest account and all associated files/records on logout or session replacement
 * @access  Protected (guest accounts only)
 */
export const cleanupGuestSession = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const rawToken =
      (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null) ||
      req.body?.token;

    if (!rawToken || rawToken.startsWith('guest_demo_token')) {
      return successResponse(res, { deleted: false }, 'No server guest session to clean up');
    }

    let decoded;
    try {
      decoded = jwt.verify(rawToken, getJwtSecret());
    } catch (_) {
      return successResponse(res, { deleted: false }, 'Guest token expired or invalid');
    }

    if (!decoded?.id || !isGuestEmail(decoded?.email)) {
      return errorResponse(res, 'Only guest accounts can be cleaned up through this endpoint', 403);
    }

    const result = await deleteGuestAccountAndData(decoded.id);
    return successResponse(res, result, 'Guest account and related data removed');
  } catch (error) {
    console.error('[Auth CleanupGuest Error]:', error);
    return errorResponse(res, error.message || 'Guest cleanup failed', 500, error);
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Get currently logged-in user profile
 * @access  Protected
 */
export const getMe = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, { user: user.toJSON() }, 'User profile retrieved');
  } catch (error) {
    console.error('[Auth GetMe Error]:', error);
    return errorResponse(res, 'Failed to fetch user profile', 500, error);
  }
};

/**
 * @route   PUT /api/auth/preferences
 * @desc    Update user language and theme preferences
 * @access  Protected
 */
export const updatePreferences = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { preferredLanguage, theme } = req.body;

    const updates = {};
    if (preferredLanguage && ['en', 'gu', 'hi'].includes(preferredLanguage)) {
      updates.preferredLanguage = preferredLanguage;
    }
    if (theme && ['dark', 'light'].includes(theme)) {
      updates.theme = theme;
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(
      res,
      { user: updatedUser.toJSON() },
      'User preferences updated successfully'
    );
  } catch (error) {
    console.error('[Auth UpdatePreferences Error]:', error);
    return errorResponse(res, 'Failed to update preferences', 500, error);
  }
};

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile name
 * @access  Protected
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { name } = req.body;

    if (!name || name.trim().length < 2) {
      return errorResponse(res, 'Name must be at least 2 characters long', 400);
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name: name.trim() },
      { new: true, runValidators: true }
    );

    if (!updatedUser) return errorResponse(res, 'User not found', 404);

    return successResponse(res, { user: updatedUser.toJSON() }, 'Profile updated successfully');
  } catch (error) {
    console.error('[Auth UpdateProfile Error]:', error);
    return errorResponse(res, 'Failed to update profile', 500, error);
  }
};

/**
 * @route   PUT /api/auth/password
 * @desc    Change password with current password verification
 * @access  Protected
 */
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return errorResponse(res, 'Please provide both current and new password', 400);
    }

    if (newPassword.length < 6) {
      return errorResponse(res, 'New password must be at least 6 characters long', 400);
    }

    const user = await User.findById(userId);
    if (!user) return errorResponse(res, 'User not found', 404);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return errorResponse(res, 'Current password is incorrect', 400);
    }

    user.password = newPassword;
    await user.save();

    await logActivity({
      userId: user._id,
      userEmail: user.email,
      action: 'PASSWORD_CHANGE',
      module: 'auth',
      details: 'User password changed successfully',
    });

    return successResponse(res, null, 'Password changed successfully');
  } catch (error) {
    console.error('[Auth ChangePassword Error]:', error);
    return errorResponse(res, 'Failed to change password', 500, error);
  }
};

/**
 * @route   POST /api/auth/forgot-password/send-otp
 * @desc    Send a 6-digit OTP to user email for password reset
 * @access  Public
 */
export const sendForgotPasswordOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return errorResponse(res, 'Please provide your email address.', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail === 'guest@docify.demo') {
      return errorResponse(res, 'Guest account password cannot be reset.', 400);
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return errorResponse(res, 'No account found with that email address.', 404);
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    user.resetOtp = hashOtp(otp);
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    user.resetOtpVerified = false;
    await user.save();

    try {
      await sendPasswordResetOtpEmail({
        to: user.email,
        name: user.name,
        otp,
      });
    } catch (mailErr) {
      user.resetOtp = null;
      user.resetOtpExpires = null;
      user.resetOtpVerified = false;
      await user.save();
      console.error('[Auth SendOTP Mail Error]:', mailErr);
      return errorResponse(res, 'Failed to send OTP email. Please try again later.', 500, mailErr);
    }

    return successResponse(res, null, 'OTP sent to your email address.');
  } catch (error) {
    console.error('[Auth SendForgotPasswordOtp Error]:', error);
    return errorResponse(res, error.message || 'Failed to send OTP', 500, error);
  }
};

/**
 * @route   POST /api/auth/forgot-password/verify-otp
 * @desc    Verify the 6-digit OTP sent to user email
 * @access  Public
 */
export const verifyForgotPasswordOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return errorResponse(res, 'Email and OTP are required.', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !user.resetOtp || !user.resetOtpExpires) {
      return errorResponse(res, 'No active OTP request found. Please request a new OTP.', 400);
    }

    if (user.resetOtpExpires.getTime() < Date.now()) {
      user.resetOtp = null;
      user.resetOtpExpires = null;
      user.resetOtpVerified = false;
      await user.save();
      return errorResponse(res, 'OTP has expired. Please request a new one.', 400);
    }

    if (hashOtp(otp.trim()) !== user.resetOtp) {
      return errorResponse(res, 'Invalid OTP. Please check and try again.', 400);
    }

    user.resetOtpVerified = true;
    await user.save();

    return successResponse(res, null, 'OTP verified successfully.');
  } catch (error) {
    console.error('[Auth VerifyForgotPasswordOtp Error]:', error);
    return errorResponse(res, error.message || 'Failed to verify OTP', 500, error);
  }
};

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Reset user password after OTP verification
 * @access  Public
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      return errorResponse(res, 'Email, new password, and confirm password are required.', 400);
    }

    if (newPassword.length < 6) {
      return errorResponse(res, 'New password must be at least 6 characters long.', 400);
    }

    if (newPassword !== confirmPassword) {
      return errorResponse(res, 'New password and confirm password do not match.', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail === 'guest@docify.demo') {
      return errorResponse(res, 'Guest account password cannot be reset.', 400);
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return errorResponse(res, 'No account found with that email address.', 404);
    }

    if (!user.resetOtpVerified || !user.resetOtpExpires || user.resetOtpExpires.getTime() < Date.now()) {
      return errorResponse(res, 'Please verify your OTP before resetting your password.', 400);
    }

    user.password = newPassword;
    user.resetOtp = null;
    user.resetOtpExpires = null;
    user.resetOtpVerified = false;
    await user.save();

    await logActivity({
      userId: user._id,
      userEmail: user.email,
      action: 'PASSWORD_RESET',
      module: 'auth',
      details: 'Password reset via OTP verification',
      ipAddress: req.ip || '127.0.0.1',
    });

    return successResponse(res, null, 'Password reset successfully! You can now log in.');
  } catch (error) {
    console.error('[Auth ForgotPassword Error]:', error);
    return errorResponse(res, error.message || 'Password reset failed', 500, error);
  }
};
