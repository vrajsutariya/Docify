import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';

/**
 * Shared global mouse-move listener registry for all MagicBento cards.
 * Keeps 60fps performance even when dozens of cards are mounted (SmartTools, DocuMind, DataInsight, etc.).
 */
const registeredCards = new Set();
let listenerAttached = false;
let rafId = null;
let lastPointer = { x: -9999, y: -9999 };

const updateAllCards = () => {
  rafId = null;
  const { x: clientX, y: clientY } = lastPointer;
  registeredCards.forEach(({ el, spotlightRadius }) => {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const clampedX = Math.max(rect.left, Math.min(clientX, rect.right));
    const clampedY = Math.max(rect.top, Math.min(clientY, rect.bottom));
    const dist = Math.hypot(clientX - clampedX, clientY - clampedY);

    const intensity = dist <= spotlightRadius
      ? Math.max(0, 1 - dist / spotlightRadius)
      : 0;

    el.style.setProperty('--bento-x', `${x}px`);
    el.style.setProperty('--bento-y', `${y}px`);
    el.style.setProperty('--bento-intensity', intensity.toFixed(3));
  });
};

const onGlobalMouseMove = (e) => {
  lastPointer = { x: e.clientX, y: e.clientY };
  if (!rafId) {
    rafId = requestAnimationFrame(updateAllCards);
  }
};

const onGlobalMouseLeave = () => {
  lastPointer = { x: -9999, y: -9999 };
  registeredCards.forEach(({ el }) => {
    if (el) el.style.setProperty('--bento-intensity', '0');
  });
};

export const useMagicBentoGlow = (cardRef, enabled = true, spotlightRadius = 300) => {
  useEffect(() => {
    if (!enabled) return;
    const entry = { el: cardRef.current, spotlightRadius };
    registeredCards.add(entry);

    if (!listenerAttached && typeof window !== 'undefined') {
      window.addEventListener('mousemove', onGlobalMouseMove, { passive: true });
      document.addEventListener('mouseleave', onGlobalMouseLeave);
      listenerAttached = true;
    }

    return () => {
      registeredCards.delete(entry);
      if (registeredCards.size === 0 && listenerAttached && typeof window !== 'undefined') {
        window.removeEventListener('mousemove', onGlobalMouseMove);
        document.removeEventListener('mouseleave', onGlobalMouseLeave);
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        listenerAttached = false;
      }
    };
  }, [cardRef, enabled, spotlightRadius]);
};

export const useBentoClickRipples = () => {
  return { ripples: [], triggerRipple: () => {} };
};

export const BentoSurfaceOverlays = ({
  enableBorderGlow = true,
  enableSpotlight = true,
  spotlightRadius = 300,
  rounded = 'rounded-2xl',
}) => (
  <>
    {enableBorderGlow && (
      <div
        className={cn('pointer-events-none absolute inset-0 transition-opacity duration-300 z-20', rounded)}
        style={{
          opacity: 'var(--bento-intensity, 0)',
          padding: '1px',
          background: `radial-gradient(${spotlightRadius}px circle at var(--bento-x, 50%) var(--bento-y, 50%), rgba(34, 211, 238, 0.42), transparent 65%)`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
    )}
    {enableSpotlight && (
      <div
        className={cn('pointer-events-none absolute inset-0 transition-opacity duration-300 z-10', rounded)}
        style={{
          opacity: 'var(--bento-intensity, 0)',
          background: `radial-gradient(${spotlightRadius}px circle at var(--bento-x, 50%) var(--bento-y, 50%), rgba(34, 211, 238, 0.08), transparent 70%)`,
        }}
      />
    )}
  </>
);

export const Card = ({
  className,
  children,
  hoverable = false,
  hoverEffect = false, // compatibility alias
  asMotion = false,
  enableBento = true,
  enableBorderGlow = true,
  enableSpotlight = true,
  spotlightRadius = 300,
  clickEffect = true,
  onClick,
  ...props
}) => {
  const isHoverable = hoverable || hoverEffect;
  const cardRef = useRef(null);

  useMagicBentoGlow(cardRef, enableBento, spotlightRadius);

  const handleClick = (e) => {
    if (onClick) onClick(e);
  };

  const cardClasses = cn(
    'relative overflow-hidden card-surface bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-6 shadow-soft dark:shadow-soft-dark text-light-body dark:text-dark-body transition-all duration-200',
    isHoverable &&
      'hover:-translate-y-0.5 hover:border-accent/30 dark:hover:border-accent-light/30 hover:shadow-md cursor-pointer',
    className
  );

  const bentoOverlays = enableBento && (
    <BentoSurfaceOverlays
      enableBorderGlow={enableBorderGlow}
      enableSpotlight={enableSpotlight}
      spotlightRadius={spotlightRadius}
      rounded="rounded-2xl"
    />
  );

  if (asMotion) {
    return (
      <motion.div
        ref={cardRef}
        whileHover={isHoverable ? { y: -2 } : undefined}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        onClick={handleClick}
        className={cardClasses}
        {...props}
      >
        {bentoOverlays}
        {children}
      </motion.div>
    );
  }

  return (
    <div
      ref={cardRef}
      onClick={handleClick}
      className={cardClasses}
      {...props}
    >
      {bentoOverlays}
      {children}
    </div>
  );
};

export const CardHeader = ({ className, children, ...props }) => (
  <div className={cn('flex flex-col space-y-1.5 pb-4 border-b border-light-border dark:border-dark-border mb-4', className)} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ className, children, ...props }) => (
  <h3 className={cn('font-heading font-semibold text-lg text-light-heading dark:text-dark-heading tracking-tight', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription = ({ className, children, ...props }) => (
  <p className={cn('text-xs text-light-body dark:text-dark-body', className)} {...props}>
    {children}
  </p>
);

export const CardContent = ({ className, children, ...props }) => (
  <div className={cn('pt-0', className)} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ className, children, ...props }) => (
  <div className={cn('flex items-center pt-4 border-t border-light-border dark:border-dark-border mt-4', className)} {...props}>
    {children}
  </div>
);

export default Card;
