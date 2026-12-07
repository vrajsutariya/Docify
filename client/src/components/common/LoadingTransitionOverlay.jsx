import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Ribbons } from './Ribbons';
import { DocifyLogo } from './DocifyLogo';

/**
 * Full-screen Docify-branded loading transition overlay with autonomous Ribbons
 * and animated DocifyLogo, shown before redirecting after login/register/guest.
 */
export const LoadingTransitionOverlay = ({
  isVisible = false,
  message = 'Preparing your Docify workspace...',
  durationMs = 2200,
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 backdrop-blur-xl overflow-hidden select-none"
        >
          {/* Autonomous Docify Cyan/Teal Ribbons */}
          <Ribbons
            colors={['#0284C7', '#06B6D4', '#22D3EE', '#67E8F9']}
            thickness={30}
            length={1.4}
          />

          {/* Subtle center radial glow */}
          <div className="absolute w-[420px] h-[420px] rounded-full bg-cyan-500/15 blur-[110px] pointer-events-none" />

          {/* Center Animated Logo & Progress */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative z-10 flex flex-col items-center text-center space-y-6 px-6 max-w-sm w-full"
          >
            {/* Orbital rings around DocifyLogo */}
            <div className="relative flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                className="absolute w-32 h-32 rounded-full border border-cyan-400/30 border-t-cyan-300"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
                className="absolute w-40 h-40 rounded-full border border-teal-400/20 border-b-cyan-400/60"
              />
              <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              >
                <DocifyLogo size="2xl" variant="badge" animated={true} withGlow={true} />
              </motion.div>
            </div>

            {/* Brand Title & Status Message */}
            <div className="space-y-1.5">
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-white">
                Doc<span className="bg-gradient-to-r from-cyan-400 to-teal-300 bg-clip-text text-transparent">ify</span>{' '}
                <span className="text-sm font-mono font-semibold text-cyan-300/80 uppercase tracking-widest">
                  AI Suite
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-cyan-100/80 font-medium">
                {message}
              </p>
            </div>

            {/* Smooth Progress Bar */}
            <div className="w-56 h-1.5 rounded-full bg-white/10 overflow-hidden border border-cyan-400/20">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: durationMs / 1000, ease: 'easeInOut' }}
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-teal-300 shadow-[0_0_12px_rgba(34,211,238,0.85)]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingTransitionOverlay;
