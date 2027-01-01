import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

const DEFAULT_MESSAGES = [
  'Preparing your workspace',
  'Loading your documents',
];

/**
 * Full-screen theme-aware brand loader for Docify.
 * Features an SVG path-drawing hexagonal aperture logo with breathing pulse,
 * ambient cyan glow, staggered letter reveal for "DOCIFY", and a sweeping
 * hairline progress bar — preserving completion handoff and timeout retry.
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
        }, 180);
      }, 100);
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

  // Path drawing and filling animations (inspired by PageLoader reference)
  const pathVariants = {
    hidden: {
      pathLength: 0,
      fillOpacity: 0,
    },
    visible: {
      pathLength: 1,
      fillOpacity: 1,
      transition: {
        pathLength: {
          duration: 2,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatType: 'mirror',
        },
        fillOpacity: {
          duration: 2,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatType: 'mirror',
        },
      },
    },
  };

  const lineVariants = {
    hidden: {
      pathLength: 0,
      opacity: 0.25,
    },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        duration: 2,
        ease: 'easeInOut',
        repeat: Infinity,
        repeatType: 'mirror',
      },
    },
  };

  const logoContainerVariants = {
    animate: {
      scale: [0.95, 1.05, 0.95],
      transition: {
        duration: 2.5,
        ease: 'easeInOut',
        repeat: Infinity,
      },
    },
  };

  const textContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 12, filter: 'blur(2px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring',
        stiffness: 90,
        damping: 12,
      },
    },
  };

  const brandName = 'DOCIFY';
  const accent = isDark ? '#22D3EE' : '#06B6D4';
  const secondaryStroke = isDark ? '#67E8F9' : '#0284C7';
  const bgGradient = isDark
    ? 'radial-gradient(circle at center, #082029 0%, #02080d 100%)'
    : 'radial-gradient(circle at center, #f0fdff 0%, #e0f7fa 100%)';
  const trackColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(6, 182, 212, 0.16)';
  const currentStatus = messages[msgIndex] || messages[0];

  const isCompleting = phase === 'completing' || phase === 'fading' || phase === 'done';
  const ariaProgress = isCompleting ? 100 : 65;
  const shouldShow = isVisible && phase !== 'done';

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
          role="progressbar"
          aria-valuenow={ariaProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Loading page content"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundImage: bgGradient,
            backgroundColor: isDark ? '#02080d' : '#f0fdff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            overflow: 'hidden',
          }}
          className="select-none px-6"
        >
          {/* Dynamic theme glow background element */}
          {!shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              animate={{
                scale: [1, 1.25, 1],
                opacity: isDark ? [0.12, 0.24, 0.12] : [0.14, 0.26, 0.14],
              }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                position: 'absolute',
                width: '280px',
                height: '280px',
                borderRadius: '50%',
                backgroundColor: accent,
                filter: 'blur(75px)',
                zIndex: 1,
                pointerEvents: 'none',
              }}
            />
          )}

          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {/* Docify Hexagonal SVG Logo with path draw & fill animation */}
            <motion.svg
              variants={shouldReduceMotion ? undefined : logoContainerVariants}
              animate={shouldReduceMotion ? undefined : 'animate'}
              width="92"
              height="92"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                filter: isDark
                  ? 'drop-shadow(0 0 12px rgba(34, 211, 238, 0.42))'
                  : 'drop-shadow(0 0 10px rgba(6, 182, 212, 0.30))',
              }}
            >
              {/* Outer Hexagonal Ring Path */}
              <motion.path
                d="M50 6 L88.1 28 L88.1 72 L50 94 L11.9 72 L11.9 28 Z M50 26 L29.2 38 L29.2 62 L50 74 L70.8 62 L70.8 38 Z"
                fillRule="evenodd"
                clipRule="evenodd"
                fill={accent}
                stroke={accent}
                strokeWidth="1.5"
                strokeLinejoin="round"
                variants={shouldReduceMotion ? undefined : pathVariants}
                initial={shouldReduceMotion ? undefined : 'hidden'}
                animate={shouldReduceMotion ? undefined : 'visible'}
              />

              {/* Top Ribbon Sweep Accent */}
              <motion.path
                d="M11.9 28 L50 6 L88.1 28 L70.8 38 L50 26 L29.2 38 Z"
                fill={secondaryStroke}
                stroke={secondaryStroke}
                strokeWidth="1.2"
                strokeLinejoin="round"
                variants={shouldReduceMotion ? undefined : pathVariants}
                initial={shouldReduceMotion ? undefined : 'hidden'}
                animate={shouldReduceMotion ? undefined : 'visible'}
              />

              {/* Inner Analytics Bars */}
              <motion.path
                d="M37.5 66 V56 M43.5 66 V50 M50 66 V54 M56.5 66 V48 M62.5 66 V43"
                stroke={accent}
                strokeWidth="2.8"
                strokeLinecap="round"
                variants={shouldReduceMotion ? undefined : lineVariants}
                initial={shouldReduceMotion ? undefined : 'hidden'}
                animate={shouldReduceMotion ? undefined : 'visible'}
              />

              {/* Ascending Trend Line */}
              <motion.path
                d="M37 51 L45 43 L53.5 47 L63 38"
                stroke={isDark ? '#A5F3FC' : '#0E7490'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                variants={shouldReduceMotion ? undefined : lineVariants}
                initial={shouldReduceMotion ? undefined : 'hidden'}
                animate={shouldReduceMotion ? undefined : 'visible'}
              />
            </motion.svg>

            {/* Text Container with staggered letter reveal */}
            <motion.div
              variants={shouldReduceMotion ? undefined : textContainerVariants}
              initial={shouldReduceMotion ? undefined : 'hidden'}
              animate={shouldReduceMotion ? undefined : 'visible'}
              className="font-heading"
              style={{
                marginTop: '24px',
                display: 'flex',
                gap: '6px',
                fontSize: '17px',
                fontWeight: 700,
                color: isDark ? '#f5f5f5' : '#0f172a',
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
              }}
            >
              {brandName.split('').map((letter, index) => (
                <motion.span
                  key={index}
                  variants={shouldReduceMotion ? undefined : letterVariants}
                  style={{
                    display: 'inline-block',
                    color: index >= 3 ? accent : undefined,
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </motion.div>

            {/* Custom Progress bar line */}
            <div
              style={{
                width: '136px',
                height: '2px',
                backgroundColor: trackColor,
                borderRadius: '1px',
                marginTop: '16px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {isCompleting ? (
                <motion.div
                  initial={{ scaleX: 0.6 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  style={{
                    width: '100%',
                    height: '100%',
                    transformOrigin: 'left center',
                    backgroundColor: accent,
                    boxShadow: `0 0 8px ${accent}`,
                  }}
                />
              ) : (
                <motion.div
                  animate={{
                    left: ['-100%', '100%'],
                  }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{
                    position: 'absolute',
                    width: '50%',
                    height: '100%',
                    background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
                  }}
                />
              )}
            </div>

            {/* Subtle Status Message */}
            {currentStatus && (
              <div className="h-5 mt-3.5 flex items-center justify-center" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentStatus}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: 'easeInOut' }}
                    className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 font-normal tracking-wide"
                  >
                    {currentStatus}
                  </motion.p>
                </AnimatePresence>
              </div>
            )}

            {/* Reserved Timeout Fallback Slot (> 8 seconds) */}
            <div className="h-8 mt-2 flex flex-col items-center justify-center">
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
