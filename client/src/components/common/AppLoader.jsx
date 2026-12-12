import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { DocifyLogo } from './DocifyLogo';

const DEFAULT_MESSAGES = [
  'Preparing your workspace',
  'Loading your documents',
];

/**
 * Minimal, theme-aware full-screen loader for Docify.
 * Features a subtle radial glow behind the logo, a 2px hairline progress bar
 * with a travelling cyan streak, 450ms minimum display, 100% completion handoff,
 * reduced-motion support, and an 8-second timeout fallback.
 */
export const AppLoader = ({
  isVisible = false,
  isReady,
  onComplete,
  message,
  statusMessages,
  onRetry,
  animateIn = true,
  minDisplayMs = 200,
  timeoutMs = 8000,
}) => {
  const { isDark } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  const messages = useMemo(() => {
    if (Array.isArray(statusMessages) && statusMessages.length > 0) {
      return statusMessages;
    }
    if (message) {
      return [message, 'Loading your documents'];
    }
    return DEFAULT_MESSAGES;
  }, [message, statusMessages]);

  const [msgIndex, setMsgIndex] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [phase, setPhase] = useState('filling'); // 'filling' | 'completing' | 'fading' | 'done'
  const mountTimeRef = useRef(Date.now());
  const completionStartedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const timersRef = useRef({ completeTimer: null, holdTimer: null, fadeTimer: null });

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Reset state whenever loader becomes visible or hidden
  useEffect(() => {
    if (!isVisible) {
      completionStartedRef.current = false;
      clearTimeout(timersRef.current.completeTimer);
      clearTimeout(timersRef.current.holdTimer);
      clearTimeout(timersRef.current.fadeTimer);
      setMsgIndex(0);
      setTimedOut(false);
      setPhase('filling');
      return;
    }

    mountTimeRef.current = Date.now();
    completionStartedRef.current = false;
    setPhase('filling');
    setTimedOut(false);

    const timeoutTimer = setTimeout(() => {
      setTimedOut(true);
    }, timeoutMs);

    return () => {
      clearTimeout(timeoutTimer);
      clearTimeout(timersRef.current.completeTimer);
      clearTimeout(timersRef.current.holdTimer);
      clearTimeout(timersRef.current.fadeTimer);
    };
  }, [isVisible, timeoutMs, retryCount]);

  // Handle dashboard-ready completion sequence without cancelling timers on phase change
  useEffect(() => {
    if (!isVisible || !isReady || completionStartedRef.current) return;
    completionStartedRef.current = true;

    const elapsed = Date.now() - mountTimeRef.current;
    const waitMs = Math.max(0, minDisplayMs - elapsed);

    const startCompletion = () => {
      setPhase('completing');
      timersRef.current.holdTimer = setTimeout(() => {
        setPhase('fading');
        timersRef.current.fadeTimer = setTimeout(() => {
          setPhase('done');
          if (onCompleteRef.current) onCompleteRef.current();
        }, 150);
      }, 80);
    };

    if (waitMs > 0) {
      timersRef.current.completeTimer = setTimeout(startCompletion, waitMs);
    } else {
      startCompletion();
    }
  }, [isVisible, isReady, minDisplayMs]);

  // Cycle status text calmly
  useEffect(() => {
    if (!isVisible || messages.length <= 1) return;

    const interval = setInterval(() => {
      setMsgIndex((prev) => (prev < messages.length - 1 ? prev + 1 : prev));
    }, 2200);

    return () => clearInterval(interval);
  }, [isVisible, messages]);

  const handleRetry = () => {
    setTimedOut(false);
    setMsgIndex(0);
    setRetryCount((c) => c + 1);
    if (onRetry) {
      onRetry();
    }
  };

  const accent = isDark ? '#22D3EE' : '#06B6D4';
  const streakColor = isDark ? '#67E8F9' : '#22D3EE';
  const trackColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.10)';
  const currentStatus = messages[msgIndex] || messages[0];

  const isCompleting = phase === 'completing' || phase === 'fading' || phase === 'done';
  const targetScale = isCompleting ? 1 : 0.85;
  const ariaProgress = isCompleting ? 100 : 85;
  const shouldShow = isVisible && phase !== 'done';

  const glowBackground = isDark
    ? 'radial-gradient(circle, rgba(34, 211, 238, 0.18) 0%, rgba(34, 211, 238, 0) 70%)'
    : 'radial-gradient(circle, rgba(6, 182, 212, 0.12) 0%, rgba(6, 182, 212, 0) 70%)';

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          key="docify-app-loader"
          initial={animateIn ? { opacity: 0 } : { opacity: 1 }}
          animate={{ opacity: phase === 'fading' ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: phase === 'fading' ? 0.25 : 0.15,
            ease: 'easeInOut',
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-cyan-50 via-cyan-100/80 to-teal-50 dark:from-[#021218] dark:via-[#041E28] dark:to-[#03151C] px-6 overflow-hidden select-none"
        >
          <div className="flex flex-col items-center justify-center text-center w-full max-w-xs">
            {/* 1. Large Docify Logo Mark with Rotating Cyber-Orbital Rings & Cyan Glow */}
            <div className="relative mb-6 flex items-center justify-center">
              {!shouldReduceMotion && (
                <>
                  {/* Outer Rotating Cyber Ring */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                    className="pointer-events-none absolute w-36 h-36 rounded-full border border-dashed border-cyan-400/45 dark:border-cyan-400/55"
                  />

                  {/* Counter-Rotating Orbital Ring */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ rotate: -360 }}
                    transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
                    className="pointer-events-none absolute w-36 h-36 sm:w-40 sm:h-40 scale-110 rounded-full border border-cyan-500/25 dark:border-cyan-300/35"
                  />

                  {/* Ambient Cyan Glow */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute -z-10 w-[260px] h-[260px] rounded-full blur-[40px]"
                    style={{ background: glowBackground }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={
                      phase === 'fading'
                        ? { opacity: 0, scale: 0.95 }
                        : {
                            scale: [0.92, 1.08, 0.92],
                            opacity: [0.2, 1, 0.2],
                          }
                    }
                    transition={
                      phase === 'fading'
                        ? { duration: 0.25, ease: 'easeOut' }
                        : {
                            duration: 0.85,
                            ease: 'easeInOut',
                            repeat: Infinity,
                          }
                    }
                  />
                </>
              )}

              <div className="relative z-10">
                <DocifyLogo size="3xl" variant="icon" animated={true} withGlow={true} />
              </div>
            </div>

            {/* 2. Wordmark */}
            <div className="mb-2 inline-flex items-baseline justify-center gap-2">
              <span className="font-heading text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                Doc<span style={{ color: accent }}>ify</span>
              </span>
              <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                AI Suite
              </span>
            </div>

            {/* 3. Short Status Line */}
            <div className="h-5 flex items-center justify-center" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentStatus}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: 'easeInOut' }}
                  className="text-sm text-zinc-500 dark:text-zinc-400 font-normal truncate max-w-full"
                >
                  {currentStatus}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* 4. Hairline Loading Bar (2px, 120px mobile / 140px desktop, 20px below) */}
            <motion.div
              role="progressbar"
              aria-valuenow={ariaProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Loading workspace"
              animate={{ opacity: phase === 'fading' ? 0 : 1 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative w-[96px] sm:w-[112px] h-[2px] mt-4 rounded-full overflow-hidden"
              style={{ backgroundColor: trackColor }}
            >
              {/* Primary Cyan Fill (scaleX only for smooth transform animation) */}
              {shouldReduceMotion ? (
                <motion.div
                  className="h-full w-full rounded-full"
                  style={{
                    transformOrigin: 'left center',
                    backgroundColor: 'var(--accent-color)',
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: targetScale }}
                  transition={{
                    duration: isCompleting ? 0.15 : 0.45,
                    ease: 'easeOut',
                  }}
                />
              ) : (
                <motion.div
                  className="h-full w-full rounded-full"
                  style={{
                    transformOrigin: 'left center',
                    backgroundColor: 'var(--accent-color)',
                    boxShadow: isDark
                      ? '0 0 8px rgba(34, 211, 238, 0.6)'
                      : '0 0 8px rgba(6, 182, 212, 0.6)',
                  }}
                  initial={{ scaleX: 0, opacity: 0.2 }}
                  animate={{
                    scaleX: targetScale,
                    opacity: isCompleting ? 1 : [0.2, 1, 0.2],
                  }}
                  transition={
                    isCompleting
                      ? { duration: 0.15, ease: 'easeOut' }
                      : {
                          scaleX: { delay: 0.05, duration: 0.45, ease: 'easeOut' },
                          opacity: { duration: 0.5, ease: 'easeInOut', repeat: Infinity },
                        }
                  }
                />
              )}

              {/* Travelling 30px Lighter Cyan Streak (once during fill, or gentle shimmer if >8s) */}
              {!shouldReduceMotion && !isCompleting && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 w-[30px] h-full rounded-full"
                  style={{ backgroundColor: streakColor }}
                  initial={{ x: -30, opacity: 0 }}
                  animate={
                    timedOut
                      ? { x: [-30, 140], opacity: [0, 0.85, 0] }
                      : { x: [-30, 140], opacity: [0, 1, 1, 0] }
                  }
                  transition={
                    timedOut
                      ? { duration: 1.0, ease: 'easeInOut', repeat: Infinity }
                      : { delay: 0.1, duration: 0.6, ease: 'easeInOut' }
                  }
                />
              )}
            </motion.div>

            {/* 5. Reserved Timeout Fallback Slot (> 8 seconds) */}
            <div className="h-10 mt-3 flex flex-col items-center justify-center">
              <AnimatePresence>
                {timedOut && !isCompleting && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400"
                  >
                    <span>Taking longer than usual</span>
                    {onRetry && (
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="font-medium underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-1.5 py-0.5 cursor-pointer"
                        style={{ color: accent }}
                      >
                        Retry
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AppLoader;
