import React, { useId } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';

/**
 * Docify Brand Logo Component
 * Hexagonal folded-ribbon aperture mark with embedded bar & line analytics.
 *
 * @param {'xs'|'sm'|'md'|'lg'|'xl'|'2xl'} [size='md'] Size preset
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
  const clipOuter = `docify-hex-out-${uid}`;
  const clipInner = `docify-hex-in-${uid}`;
  const gradMain = `docify-main-${uid}`;
  const gradBlue = `docify-blue-${uid}`;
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
    '3xl': { box: 112, icon: 'w-24 h-24 sm:w-28 sm:h-28', text: 'text-5xl', badge: 'text-sm' },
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
        <clipPath id={clipOuter}>
          <polygon points="50,6 88.1,28 88.1,72 50,94 11.9,72 11.9,28" />
        </clipPath>
        <clipPath id={clipInner}>
          <polygon points="50,26 70.8,38 70.8,62 50,74 29.2,62 29.2,38" />
        </clipPath>

        <linearGradient id={gradMain} x1="12" y1="6" x2="88" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06C6DF" />
          <stop offset="50%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={gradBlue} x1="20" y1="20" x2="85" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={gradCurl} x1="65" y1="20" x2="88" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id={gradBars} x1="38" y1="69" x2="62" y2="45" gradientUnits="userSpaceOnUse">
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

      {/* Hexagonal Aperture Ring */}
      <g clipPath={`url(#${clipOuter})`}>
        {/* Base Hexagon Fill */}
        <rect x="6" y="6" width="88" height="88" fill={`url(#${gradMain})`} />

        {/* Swirling Folded Ribbons */}
        {/* Top-left to top cyan-blue fold */}
        <path
          d="M11 27 C24 14 48 13 68 25 L50 6 L11 27 Z"
          fill="#06C6DF"
        />
        {/* Left deep blue crescent */}
        <path
          d="M11 27 C22 25 32 32 30 48 C22 52 14 54 11 50 Z"
          fill={`url(#${gradBlue})`}
        />
        {/* Top-right sweeping blue ribbon */}
        <path
          d="M28 24 C45 12 69 17 75 38 L88 28 L50 6 Z"
          fill={`url(#${gradMain})`}
        />
        {/* Right deep blue crescent */}
        <path
          d="M89 50 C80 62 68 62 67 48 C74 44 82 44 89 50 Z"
          fill={`url(#${gradBlue})`}
        />
        {/* Bottom-right cyan-blue fold */}
        <path
          d="M89 72 C74 86 50 87 31 74 L50 94 L89 72 Z"
          fill="#06B6D4"
        />
        {/* Bottom sweeping blue ribbon */}
        <path
          d="M72 76 C55 88 31 83 25 62 L12 72 L50 94 Z"
          fill={`url(#${gradBlue})`}
        />

        {/* Top-Right Curled Highlight Flap */}
        <path
          d="M66 20 C76 26 83 38 88 50 C78 44 70 40 68 38 C68 30 67 24 66 20 Z"
          fill={`url(#${gradCurl})`}
        />

        {/* Bottom-Left Curled Highlight Flap */}
        <path
          d="M34 80 C24 74 17 62 12 50 C22 56 30 60 32 62 C32 70 33 76 34 80 Z"
          fill={`url(#${gradCurl})`}
        />

        {/* Subtle Inner Ribbon Edge Highlights */}
        <path
          d="M26 26 C40 16 62 16 74 34"
          stroke="#67E8F9"
          strokeWidth="1.2"
          strokeOpacity="0.65"
          fill="none"
        />
        <path
          d="M74 74 C60 84 38 84 26 66"
          stroke="#67E8F9"
          strokeWidth="1.2"
          strokeOpacity="0.65"
          fill="none"
        />
      </g>

      {/* Inner Hexagonal Window Background */}
      <polygon
        points="50,26 70.8,38 70.8,62 50,74 29.2,62 29.2,38"
        className={variant === 'badge' ? 'fill-[#030814]' : 'fill-white dark:fill-black'}
      />

      {/* Analytics Bar & Line Chart Inside Inner Hexagon */}
      <g clipPath={`url(#${clipInner})`}>
        {/* 5 Vertical Bars */}
        <rect x="37.5" y="58" width="3" height="12" rx="0.6" fill={`url(#${gradBars})`} />
        <rect x="42.8" y="51" width="3" height="19" rx="0.6" fill={`url(#${gradBars})`} />
        <rect x="48.1" y="56" width="3" height="14" rx="0.6" fill={`url(#${gradBars})`} />
        <rect x="53.4" y="52" width="3" height="18" rx="0.6" fill={`url(#${gradBars})`} />
        <rect x="58.7" y="45" width="3" height="25" rx="0.6" fill={`url(#${gradBars})`} />

        {/* Secondary Faint Trend Line */}
        <path
          d="M35 45 L45 38 L54 50 L63 42"
          stroke="#BAE6FD"
          strokeWidth="1.3"
          strokeOpacity="0.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="45" cy="38" r="1.6" fill="#BAE6FD" fillOpacity="0.7" />

        {/* Primary Cyan Trend Line & Nodes */}
        <path
          d="M37.5 53 L45 45 L53.5 49 L62 41"
          stroke="#22D3EE"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="37.5" cy="53" r="2" fill="#22D3EE" />
        <circle cx="45" cy="45" r="2.1" fill="#38BDF8" />
        <circle cx="53.5" cy="49" r="2.1" fill="#38BDF8" />
        <circle cx="62" cy="41" r="2" fill="#67E8F9" />
      </g>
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
