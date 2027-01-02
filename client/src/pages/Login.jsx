import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  ArrowRight,
  Globe,
  Sun,
  Moon,
  Sparkles,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import authService from '../services/authService';
import { Dropdown } from '../components/common/Dropdown';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import { OtpInput } from '../components/common/OtpInput';
import { CosmicOrbitalBackground } from '../components/auth/CosmicOrbitalBackground';
import { DocifyLogo } from '../components/common/DocifyLogo';
import { AppLoader } from '../components/common/AppLoader';
import { ParticleNetworkBackground } from '../components/common/ParticleNetworkBackground';
import { subscribeServerStatus, getServerStatus } from '../services/serverWakeup';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGuestSubmitting, setIsGuestSubmitting] = useState(false);
  const [redirectLoading, setRedirectLoading] = useState({ active: false, message: '' });
  const [serverStatus, setServerStatus] = useState(() => getServerStatus());

  useEffect(() => {
    return subscribeServerStatus(setServerStatus);
  }, []);

  // Forgot Password Modal State (3-step OTP flow: 'email' -> 'otp' -> 'reset')
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);

  const openForgotModal = () => {
    setForgotStep('email');
    setForgotEmail(email || '');
    setForgotOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setForgotError('');
    setForgotSuccess('');
    setForgotOpen(true);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');

    if (!forgotEmail) {
      setForgotError('Please enter your registered email address.');
      return;
    }

    setForgotSubmitting(true);
    try {
      const res = await authService.sendForgotPasswordOtp(forgotEmail);
      setForgotSuccess(res?.message || 'OTP sent to your email address.');
      setForgotStep('otp');
    } catch (err) {
      setForgotError(err?.response?.data?.message || err?.message || 'Failed to send OTP.');
    } finally {
      setForgotSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');

    if (!forgotOtp || forgotOtp.trim().length < 6) {
      setForgotError('Please enter the 6-digit OTP sent to your email.');
      return;
    }

    setForgotSubmitting(true);
    try {
      const res = await authService.verifyForgotPasswordOtp(forgotEmail, forgotOtp.trim());
      setForgotSuccess(res?.message || 'OTP verified! Please set your new password.');
      setForgotStep('reset');
    } catch (err) {
      setForgotError(err?.response?.data?.message || err?.message || 'Invalid or expired OTP.');
    } finally {
      setForgotSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');

    if (!forgotEmail || !newPassword || !confirmPassword) {
      setForgotError('Please fill in all fields.');
      return;
    }
    if (newPassword.length < 6) {
      setForgotError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError('New password and confirm password do not match.');
      return;
    }

    setForgotSubmitting(true);
    try {
      const res = await authService.forgotPassword(forgotEmail, newPassword, confirmPassword);
      setForgotSuccess(res?.message || 'Password reset successfully! You can now log in.');
      setEmail(forgotEmail);
      setPassword('');
      setTimeout(() => {
        setForgotOpen(false);
      }, 1500);
    } catch (err) {
      setForgotError(err?.response?.data?.message || err?.message || 'Failed to reset password.');
    } finally {
      setForgotSubmitting(false);
    }
  };

  const { login, guestLogin } = useAuth();
  const { t, currentLanguage, setLanguage, languages } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const currentLangObj = languages.find((l) => l.code === currentLanguage) || languages[0];

  const languageDropdownItems = languages.map((lang) => ({
    id: lang.code,
    label: `${lang.nativeName} (${lang.script})`,
    active: lang.code === currentLanguage,
    onClick: () => setLanguage(lang.code),
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage(t('auth.validationRequired', 'Please enter your email and password.'));
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      const target = location.state?.from?.pathname || '/dashboard';
      if (target === '/dashboard') {
        navigate('/dashboard', {
          replace: true,
          state: {
            showPostLoginLoader: true,
            loaderStartTime: Date.now(),
          },
        });
      } else {
        setRedirectLoading({
          active: true,
          message: 'Preparing your workspace',
        });
        setTimeout(() => {
          navigate(target, { replace: true });
        }, 150);
      }
    } else {
      setErrorMessage(result.message || t('auth.loginFailed', 'Invalid credentials.'));
    }
  };

  const handleGuestExplore = async () => {
    setIsGuestSubmitting(true);
    await guestLogin();
    setIsGuestSubmitting(false);
    navigate('/dashboard', {
      state: {
        showPostLoginLoader: true,
        loaderStartTime: Date.now(),
      },
    });
  };

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-slate-100 flex flex-col justify-between overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-600 dark:selection:text-cyan-200 transition-colors duration-200">
      <AppLoader
        isVisible={redirectLoading.active}
        message={redirectLoading.message}
      />
      {/* Cosmic background with orbital rings, nodes, and top beam */}
      <CosmicOrbitalBackground flyUp={isSubmitting || isGuestSubmitting} />
      <ParticleNetworkBackground />

      {/* Top Header Bar */}
      <header className="relative z-20 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <Link to="/" className="flex items-center gap-2.5 group">
          <DocifyLogo size="sm" animated={true} withGlow={true} className="group-hover:scale-110 transition-transform" />
          <span className="font-heading font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
            Doc<span className="text-cyan-500 dark:text-cyan-400">ify</span>
          </span>
        </Link>

        {/* Right Header: Theme Mode Button (Identical to Navbar/App Mode Switcher) */}
        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Theme Mode"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="p-2 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-heading dark:text-dark-heading hover:border-accent dark:hover:border-accent-light transition-colors relative cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.div
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Sun className="w-4 h-4 text-accent-light" />
                </motion.div>
              ) : (
                <motion.div
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Moon className="w-4 h-4 text-accent-dark" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-10">
        {/* Brand Headline (Matching Screenshot Typography) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{
            opacity: (isSubmitting || isGuestSubmitting) ? 0 : 1,
            scale: (isSubmitting || isGuestSubmitting) ? 1.35 : 1,
          }}
          transition={{
            duration: (isSubmitting || isGuestSubmitting) ? 0.45 : 0.35,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="text-center mb-6 sm:mb-8"
        >
          <div className="flex justify-center mb-3">
            <DocifyLogo size="lg" animated={true} withGlow={true} />
          </div>
          <h1 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl tracking-tight bg-gradient-to-r from-cyan-400 via-cyan-300 to-teal-200 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(6,182,212,0.45)]">
            Docify
          </h1>
          <p className="font-heading font-bold text-lg sm:text-xl md:text-2xl text-slate-800 dark:text-white tracking-tight mt-1.5">
            One platform.
          </p>
          <p className="font-heading font-semibold text-xs sm:text-sm text-cyan-600 dark:text-cyan-400 tracking-wider mt-0.5">
            End-to-End Operations.
          </p>
        </motion.div>

        {/* Central Glassmorphic Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{
            opacity: (isSubmitting || isGuestSubmitting) ? 0 : 1,
            scale: (isSubmitting || isGuestSubmitting) ? 1.35 : 1,
          }}
          transition={{
            duration: (isSubmitting || isGuestSubmitting) ? 0.45 : 0.35,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="w-full max-w-[420px]"
        >
          <div className="bg-white/85 dark:bg-[#0b1329]/80 backdrop-blur-xl border border-slate-200/90 dark:border-cyan-500/25 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(6,182,212,0.1)] dark:shadow-[0_0_45px_rgba(6,182,212,0.12)] space-y-5">
            {/* Card Header */}
            <div className="text-center space-y-1">
              <h2 className="font-heading font-bold text-xl text-slate-900 dark:text-white tracking-tight">
                {t('auth.loginTitle', 'Welcome Back')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('auth.loginSubtitle', 'Login to your account to continue')}
              </p>
            </div>

            {/* Server Wake-up Notice */}
            <AnimatePresence>
              {serverStatus === 'waking' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center gap-2 text-xs text-cyan-600 dark:text-cyan-300"
                >
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                  <span>Starting server, please wait a few seconds…</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Notice */}
            <AnimatePresence>
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-500 dark:text-red-400"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username / Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('auth.emailLabel', 'Username')}
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('auth.emailPlaceholder', 'Enter your email')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700/70 bg-slate-50 dark:bg-[#060b1b]/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('auth.passwordLabel', 'Password')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.passwordPlaceholder', 'Enter your password')}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700/70 bg-slate-50 dark:bg-[#060b1b]/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-500 dark:hover:text-cyan-300 transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Forgot Password */}
                <div className="flex justify-end pt-0.5">
                  <button
                    type="button"
                    onClick={openForgotModal}
                    className="text-xs text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 hover:underline cursor-pointer transition-colors"
                  >
                    {t('auth.forgotPassword', 'Forgot password?')}
                  </button>
                </div>
              </div>

              {/* Submit Button (Vibrant Cyan Solid) */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_22px_rgba(6,182,212,0.4)] hover:shadow-[0_0_30px_rgba(6,182,212,0.65)] active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{t('auth.signInButton', 'Login')}</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                )}
              </button>
            </form>

            {/* Switch to Register */}
            <div className="pt-2 text-center border-t border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
              <span>{t('auth.dontHaveAccount', "Don't have an account?")} </span>
              <Link
                to="/register"
                className="font-semibold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 hover:underline ml-1"
              >
                {t('auth.signUpButton', 'Create Free Account')}
              </Link>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Mini Footer (Matching Screenshot) */}
      <footer className="relative z-20 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Docify. All rights reserved.
      </footer>

      {/* Forgot Password Modal (3-step OTP flow) */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        description={
          forgotStep === 'email'
            ? 'Step 1 of 3: Enter your registered email to receive an OTP.'
            : forgotStep === 'otp'
              ? `Step 2 of 3: Enter the 6-digit OTP sent to ${forgotEmail}.`
              : 'Step 3 of 3: Create and confirm your new password.'
        }
      >
        <div className="space-y-4 py-1">
          {/* Stepper Indicator */}
          <div className="flex items-center gap-2 text-[11px] font-medium">
            <span
              className={`px-2.5 py-1 rounded-full ${
                forgotStep === 'email'
                  ? 'bg-cyan-500/20 text-cyan-500 border border-cyan-500/40'
                  : 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
              }`}
            >
              1. Email
            </span>
            <span className="text-slate-400">→</span>
            <span
              className={`px-2.5 py-1 rounded-full ${
                forgotStep === 'otp'
                  ? 'bg-cyan-500/20 text-cyan-500 border border-cyan-500/40'
                  : forgotStep === 'reset'
                    ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                    : 'bg-slate-200/60 dark:bg-slate-800 text-slate-500'
              }`}
            >
              2. Verify OTP
            </span>
            <span className="text-slate-400">→</span>
            <span
              className={`px-2.5 py-1 rounded-full ${
                forgotStep === 'reset'
                  ? 'bg-cyan-500/20 text-cyan-500 border border-cyan-500/40'
                  : 'bg-slate-200/60 dark:bg-slate-800 text-slate-500'
              }`}
            >
              3. New Password
            </span>
          </div>

          {forgotError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2 text-xs text-red-500 dark:text-red-400">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{forgotError}</span>
            </div>
          )}

          {forgotSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{forgotSuccess}</span>
            </div>
          )}

          {forgotStep === 'email' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-light-heading dark:text-dark-heading">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-heading dark:text-dark-heading text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setForgotOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={forgotSubmitting}>
                  Send OTP
                </Button>
              </div>
            </form>
          )}

          {forgotStep === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-light-heading dark:text-dark-heading">
                  Verification OTP
                </label>
                <OtpInput
                  value={forgotOtp}
                  onChange={setForgotOtp}
                  disabled={forgotSubmitting}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setForgotStep('email');
                    setForgotError('');
                    setForgotSuccess('');
                  }}
                  className="text-slate-500 hover:text-cyan-500 underline cursor-pointer"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={forgotSubmitting}
                  onClick={handleSendOtp}
                  className="text-cyan-600 dark:text-cyan-400 hover:underline font-medium cursor-pointer disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setForgotOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={forgotSubmitting}>
                  Verify OTP
                </Button>
              </div>
            </form>
          )}

          {forgotStep === 'reset' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-light-heading dark:text-dark-heading">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-heading dark:text-dark-heading text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-light-body dark:text-dark-body hover:text-accent"
                    aria-label="Toggle new password visibility"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-light-heading dark:text-dark-heading">
                  Confirm Password
                </label>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-heading dark:text-dark-heading text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setForgotOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={forgotSubmitting}>
                  Reset Password
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Login;
