import React from 'react';
import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../utils/cn';

/**
 * Unified Brand Loader for Docify (matches PageLoader reference).
 * Used across Suspense fallbacks, ProtectedRoute, AdminRoute, and inline views.
 *
 * @param {'sm'|'md'|'lg'|'xl'} [size='md'] Overall scale
 * @param {string} [label] Optional status text
 * @param {string} [sublabel] Optional secondary context message
 * @param {number} [progress] Optional 0-100 percentage
 * @param {boolean} [fullPage=false] Fixed full-viewport overlay
 * @param {boolean} [showBar=true] Whether to show the sweeping progress bar line
 * @param {string} [className] Extra styling
 */
export const Loader = ({
  size = 'md',
  label,
  sublabel,
  fullPage = false,
  showBar = true,
  className,
}) => {
  const { isDark } = useTheme();

  const logoDimensions = {
    sm: 44,
    md: 68,
    lg: 85,
    xl: 96,
  };

  const barWidths = {
    sm: 90,
    md: 120,
    lg: 130,
    xl: 145,
  };

  const fontSizes = {
    sm: 11,
    md: 14,
    lg: 16,
    xl: 18,
  };

  const accent = isDark ? '#22D3EE' : '#06B6D4';
  const secondaryStroke = isDark ? '#67E8F9' : '#0284C7';
  const svgSize = logoDimensions[size] || logoDimensions.md;
  const barWidth = barWidths[size] || barWidths.md;
  const textSize = fontSizes[size] || fontSizes.md;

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

  const content = (
    <div
      style={{
        position: 'relative',
        zIndex: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
      className={cn('select-none', className)}
    >
      {/* Animated SVG Logo with path draw & fill */}
      <motion.svg
        variants={logoContainerVariants}
        animate="animate"
        width={svgSize}
        height={svgSize}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter: isDark
            ? 'drop-shadow(0 0 10px rgba(34, 211, 238, 0.4))'
            : 'drop-shadow(0 0 10px rgba(6, 182, 212, 0.3))',
        }}
      >
        <motion.path
          d="M50 6 L88.1 28 L88.1 72 L50 94 L11.9 72 L11.9 28 Z M50 26 L29.2 38 L29.2 62 L50 74 L70.8 62 L70.8 38 Z"
          fillRule="evenodd"
          clipRule="evenodd"
          fill={accent}
          stroke={accent}
          strokeWidth="1.5"
          strokeLinejoin="round"
          variants={pathVariants}
          initial="hidden"
          animate="visible"
        />
        <motion.path
          d="M11.9 28 L50 6 L88.1 28 L70.8 38 L50 26 L29.2 38 Z"
          fill={secondaryStroke}
          stroke={secondaryStroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
          variants={pathVariants}
          initial="hidden"
          animate="visible"
        />
        <motion.path
          d="M37.5 66 V56 M43.5 66 V50 M50 66 V54 M56.5 66 V48 M62.5 66 V43"
          stroke={accent}
          strokeWidth="2.8"
          strokeLinecap="round"
          variants={lineVariants}
          initial="hidden"
          animate="visible"
        />
        <motion.path
          d="M37 51 L45 43 L53.5 47 L63 38"
          stroke={isDark ? '#A5F3FC' : '#0E7490'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={lineVariants}
          initial="hidden"
          animate="visible"
        />
      </motion.svg>

      {/* Staggered Brand Name Letters */}
      <motion.div
        variants={textContainerVariants}
        initial="hidden"
        animate="visible"
        className="font-heading"
        style={{
          marginTop: size === 'sm' ? '12px' : '22px',
          display: 'flex',
          gap: size === 'sm' ? '3px' : '5px',
          fontSize: `${textSize}px`,
          fontWeight: 600,
          color: isDark ? '#f5f5f5' : '#0f172a',
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
        }}
      >
        {brandName.split('').map((letter, index) => (
          <motion.span
            key={index}
            variants={letterVariants}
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
      {showBar && (
        <div
          style={{
            width: `${barWidth}px`,
            height: '2px',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(6, 182, 212, 0.16)',
            borderRadius: '1px',
            marginTop: size === 'sm' ? '10px' : '16px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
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
        </div>
      )}

      {/* Optional label / sublabel */}
      {label && (
        <p className="mt-3 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-normal tracking-wide text-center">
          {label}
        </p>
      )}
      {sublabel && (
        <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500 text-center">
          {sublabel}
        </p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div
        role="progressbar"
        aria-label="Loading page content"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: isDark ? '#02080d' : '#f0fdff',
          backgroundImage: isDark
            ? 'radial-gradient(circle at center, #082029 0%, #02080d 100%)'
            : 'radial-gradient(circle at center, #f0fdff 0%, #e0f7fa 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          overflow: 'hidden',
        }}
      >
        {/* Dynamic theme glow background element */}
        <motion.div
          aria-hidden="true"
          animate={{
            scale: [1, 1.25, 1],
            opacity: isDark ? [0.12, 0.22, 0.12] : [0.14, 0.24, 0.14],
          }}
          transition={{
            duration: 3.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            width: '260px',
            height: '260px',
            borderRadius: '50%',
            backgroundColor: accent,
            filter: 'blur(75px)',
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;
