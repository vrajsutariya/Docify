import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

const DEFAULT_MESSAGES = [
  'Preparing your workspace',
  'Loading your documents',
];

/**
 * Minimal, theme-aware full-screen loader for Docify.
 * Features a self-drawing Docify "D" mark with a subtle AI spark pulse,
 * single cyan accent, zero heavy glow, reduced-motion support, and 8s timeout fallback.
 */
export const AppLoader = ({
  isVisible = false,
  message,
  statusMessages,
  onRetry,
  animateIn = true,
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

  // Reset state whenever loader opens or user retries
  useEffect(() => {
    if (!isVisible) {
      setMsgIndex(0);
      setTimedOut(false);
      return;
    }

    setTimedOut(false);
    const timeoutTimer = setTimeout(() => {
      setTimedOut(true);
    }, timeoutMs);

    return () => clearTimeout(timeoutTimer);
  }, [isVisible, timeoutMs, retryCount]);

  // Cycle status text calmly once or twice without layout shift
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

  // Single cyan accent per theme, neutral track for everything else
  const accent = isDark ? '#22D3EE' : '#06B6D4';
  const trackColor = isDark ? '#27272A' : '#E4E4E7';
  const currentStatus = messages[msgIndex] || messages[0];

  const fadeDuration = shouldReduceMotion ? 0.5 : 0.25;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="docify-app-loader"
          role="status"
          aria-live="polite"
          initial={animateIn ? { opacity: 0 } : { opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: fadeDuration, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-white dark:bg-black px-6 overflow-hidden select-none"
        >
          <span className="sr-only">Loading Docify. {currentStatus}</span>

          <div className="flex flex-col items-center justify-center text-center w-full max-w-xs">
            {/* 1. Docify Logo Mark */}
            <div className="mb-5 flex items-center justify-center">
              <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="w-14 h-14 shrink-0"
              >
                {/* Subtle Document Sheet Silhouette */}
                <path
                  d="M26 18 C26 14.6863 28.6863 12 32 12 H60 L78 30 V72 C78 75.3137 75.3137 78 72 78 H32 C28.6863 78 26 75.3137 26 72 V18 Z"
                  stroke={trackColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M60 12 V28 C60 29.1046 60.8954 30 62 30 H78"
                  stroke={trackColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Base "D" Track */}
                <path
                  d="M22 26 C22 22.6863 24.6863 20 28 20 H54 C68.3594 20 80 31.6406 80 46 C80 58.7495 70.7893 69.3496 58.6416 71.5518 L64 80 C64.7 81.1 63.8 82.5 62.5 82.5 H28 C24.6863 82.5 22 79.8137 22 76.5 V26 Z"
                  stroke={trackColor}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Animated Self-Drawing "D" Stroke (or static in reduced motion) */}
                {shouldReduceMotion ? (
                  <path
                    d="M22 26 C22 22.6863 24.6863 20 28 20 H54 C68.3594 20 80 31.6406 80 46 C80 58.7495 70.7893 69.3496 58.6416 71.5518 L64 80 C64.7 81.1 63.8 82.5 62.5 82.5 H28 C24.6863 82.5 22 79.8137 22 76.5 V26 Z"
                    stroke={accent}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <motion.path
                    d="M22 26 C22 22.6863 24.6863 20 28 20 H54 C68.3594 20 80 31.6406 80 46 C80 58.7495 70.7893 69.3496 58.6416 71.5518 L64 80 C64.7 81.1 63.8 82.5 62.5 82.5 H28 C24.6863 82.5 22 79.8137 22 76.5 V26 Z"
                    stroke={accent}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, pathOffset: 0 }}
                    animate={{
                      pathLength: [0, 1, 0],
                      pathOffset: [0, 0, 1],
                    }}
                    transition={{
                      duration: 1.4,
                      ease: 'easeInOut',
                      repeat: Infinity,
                    }}
                  />
                )}

                {/* Central 4-Point AI Spark */}
                {shouldReduceMotion ? (
                  <path
                    d="M52 36 C52 42 46 46 40 46 C46 46 52 50 52 56 C52 50 58 46 64 46 C58 46 52 42 52 36 Z"
                    fill={accent}
                  />
                ) : (
                  <motion.path
                    d="M52 36 C52 42 46 46 40 46 C46 46 52 50 52 56 C52 50 58 46 64 46 C58 46 52 42 52 36 Z"
                    fill={accent}
                    style={{ transformOrigin: '52px 46px' }}
                    animate={{
                      scale: [0.88, 1.06, 0.88],
                      opacity: [0.65, 1, 0.65],
                    }}
                    transition={{
                      duration: 1.4,
                      ease: 'easeInOut',
                      repeat: Infinity,
                    }}
                  />
                )}
              </svg>
            </div>

            {/* 2. Wordmark (Cleanly spaced, zero overlap) */}
            <div className="mb-2 inline-flex items-baseline justify-center gap-2">
              <span className="font-heading text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                Doc<span style={{ color: accent }}>ify</span>
              </span>
              <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                AI Suite
              </span>
            </div>

            {/* 3. Single Short Status Line (Fixed height to prevent layout shift) */}
            <div className="h-5 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentStatus}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="text-sm text-zinc-500 dark:text-zinc-400 font-normal truncate max-w-full"
                >
                  {currentStatus}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* 4. Reserved Timeout Fallback Slot (Zero layout shift) */}
            <div className="h-12 mt-4 flex flex-col items-center justify-center">
              <AnimatePresence>
                {timedOut && (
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
