import { Router } from 'express';
import {
  sendRegisterOtp,
  register,
  login,
  guestLogin,
  cleanupGuestSession,
  getMe,
  updatePreferences,
  updateProfile,
  changePassword,
  sendForgotPasswordOtp,
  verifyForgotPasswordOtp,
  forgotPassword,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register/send-otp', sendRegisterOtp);
router.post('/register', register);
router.post('/login', login);
router.post('/guest', guestLogin);
router.post('/guest/cleanup', cleanupGuestSession);
router.delete('/guest', cleanupGuestSession);
router.post('/forgot-password/send-otp', sendForgotPasswordOtp);
router.post('/forgot-password/verify-otp', verifyForgotPasswordOtp);
router.post('/forgot-password', forgotPassword);
router.get('/me', requireAuth, getMe);
router.put('/preferences', requireAuth, updatePreferences);
router.put('/profile', requireAuth, updateProfile);
router.put('/password', requireAuth, changePassword);

export default router;
