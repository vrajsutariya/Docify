import React, { useId } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';

/**
 * Docify Brand Logo Component
 * Sleek "D" document mark with a curled top-right page corner and
 * embedded bar & line analytics inside the counter.
 *
 * @param {'xs'|'sm'|'md'|'lg'|'xl'|'2xl'|'3xl'} [size='md'] Size preset
 * @param {'icon'|'badge'|'full'} [variant='icon'] Layout variant
 * @param {boolean} [animated=false] Whether to animate hover/tap
 * @param {boolean} [withGlow=false] Adds a subtle cyan aura
 * @param {string} [className] Custom class names
 */
export const DocifyLogo = ({
  size = 'md',
  variant = 'icon',
  animated = false,
  withGlow = false,
  className,
  ...props
}) => {
  const uid = useId().replace(/:/g, '');
  const gradD = `docify-d-${uid}`;
  const gradCurl = `docify-curl-${uid}`;
  const gradBars = `docify-bars-${uid}`;
  const gradBg = `docify-bg-${uid}`;

  const sizeMap = {
    xs: { box: 20, icon: 'w-5 h-5', text: 'text-sm', badge: 'text-[9px]' },
    sm: { box: 28, icon: 'w-7 h-7', text: 'text-base', badge: 'text-[10px]' },
    md: { box: 36, icon: 'w-9 h-9', text: 'text-xl', badge: 'text-[10px]' },
    lg: { box: 48, icon: 'w-12 h-12', text: 'text-2xl', badge: 'text-xs' },
    xl: { box: 64, icon: 'w-16 h-16', text: 'text-3xl', badge: 'text-xs' },
    '2xl': { box: 80, icon: 'w-20 h-20', text: 'text-4xl', badge: 'text-sm' },
    '3xl': { box: 112, icon: 'w-28 h-28', text: 'text-5xl', badge: 'text-base' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  const LogoSVG = (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        currentSize.icon,
        'shrink-0 select-none transition-all duration-300',
        withGlow && 'drop-shadow-[0_0_10px_rgba(6,182,212,0.4)]',
        className
      )}
      {...props}
    >
      <defs>
        <linearGradient id={gradD} x1="20" y1="14" x2="80" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06C6DF" />
          <stop offset="52%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={gradCurl} x1="54" y1="14" x2="78" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F7FA" />
          <stop offset="55%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id={gradBars} x1="38" y1="73" x2="62" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#67E8F9" />
        </linearGradient>
        <linearGradient id={gradBg} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0A1628" />
          <stop offset="100%" stopColor="#020813" />
        </linearGradient>
      </defs>

      {/* Optional Badge Squircle Base */}
      {variant === 'badge' && (
        <rect
          x="3"
          y="3"
          width="94"
          height="94"
          rx="22"
          fill={`url(#${gradBg})`}
          stroke="#06B6D4"
          strokeWidth="1.5"
          strokeOpacity="0.35"
        />
      )}

      {/* Main "D" Document Silhouette */}
      <path
        d="M21 14 H52 C58.5 14 62.5 17.5 65 24 L78 37 C79 40.5 79 45 79 50 C79 70.5 65 86 45 86 H21 V14 Z"
        fill={`url(#${gradD})`}
      />

      {/* Inner "D" Counter */}
      <path
        d="M34 27 H51 C61 27 68 36 68 50 C68 64 61 73 51 73 H34 V27 Z"
        className={variant === 'badge' ? 'fill-[#030814]' : 'fill-white dark:fill-black'}
      />

      {/* Analytics Bar Chart inside "D" Counter */}
      <rect x="37.5" y="60" width="3.2" height="13" rx="0.6" fill={`url(#${gradBars})`} />
      <rect x="43" y="52" width="3.2" height="21" rx="0.6" fill={`url(#${gradBars})`} />
      <rect x="48.5" y="57" width="3.2" height="16" rx="0.6" fill={`url(#${gradBars})`} />
      <rect x="54" y="53" width="3.2" height="20" rx="0.6" fill={`url(#${gradBars})`} />
      <rect x="59.5" y="45" width="3.2" height="28" rx="0.6" fill={`url(#${gradBars})`} />

      {/* Secondary Faint Trend Line */}
      <path
        d="M35 45 L45 38 L54 50 L62 41"
        stroke="#BAE6FD"
        strokeWidth="1.4"
        strokeOpacity="0.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="45" cy="38" r="1.7" fill="#BAE6FD" fillOpacity="0.7" />

      {/* Primary Cyan Trend Line & Nodes */}
      <path
        d="M37.5 54 L45 45 L54 49 L62 41"
        stroke="#22D3EE"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="37.5" cy="54" r="2.1" fill="#22D3EE" />
      <circle cx="45" cy="45" r="2.2" fill="#38BDF8" />
      <circle cx="54" cy="49" r="2.2" fill="#38BDF8" />
      <circle cx="62" cy="41" r="2.1" fill="#67E8F9" />

      {/* Subtle Shadow Under Page Curl */}
      <path
        d="M52 14 C57.5 14 60 19.5 60 27 L54 27 C54 20 53 15 52 14 Z"
        fill="#0369A1"
        fillOpacity="0.75"
      />
      <path
        d="M61 35 H78.5 C78.8 37.5 79 39.5 79 41 C75 37.5 68 35.5 61 35 Z"
        fill="#0369A1"
        fillOpacity="0.6"
      />

      {/* Curled Top-Right Page Flap */}
      <path
        d="M52 14 C61 14 79 30 79 41 C75 37 68 35 60 35 C59 26 57 18 52 14 Z"
        fill={`url(#${gradCurl})`}
      />
    </svg>
  );

  if (variant === 'full') {
    return (
      <div className={cn('inline-flex items-center gap-2.5 group select-none', className)}>
        <div className="relative flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
          {LogoSVG}
        </div>
        <div className="flex items-center gap-1.5">
          <span className={cn('font-heading font-black tracking-tight text-light-heading dark:text-dark-heading', currentSize.text)}>
            Doc<span className="text-cyan-500 dark:text-cyan-400">ify</span>
          </span>
          <span className={cn(
            'hidden sm:inline-block font-mono uppercase tracking-wider font-bold px-1.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25',
            currentSize.badge
          )}>
            AI Suite
          </span>
        </div>
      </div>
    );
  }

  if (animated) {
    return (
      <motion.div
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="relative inline-flex items-center justify-center shrink-0"
      >
        {LogoSVG}
      </motion.div>
    );
  }

  return LogoSVG;
};

export default DocifyLogo;
