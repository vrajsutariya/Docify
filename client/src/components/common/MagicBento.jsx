import React, { useRef, useState, useEffect } from 'react';
import { cn } from '../../utils/cn';

/**
 * MagicBento interactive card wrapper with minimal mouse-move spotlight,
 * proximity border glow, and click ripple animation.
 */
export const MagicBentoCard = ({
  children,
  className = '',
  radius = 20,
  enableBorderGlow = true,
  enableSpotlight = true,
  spotlightRadius = 300,
  clickEffect = true,
  onClick,
  ...props
}) => {
  const cardRef = useRef(null);
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    let rafId = null;
    const handleMouseMove = (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const clampedX = Math.max(rect.left, Math.min(e.clientX, rect.right));
        const clampedY = Math.max(rect.top, Math.min(e.clientY, rect.bottom));
        const dist = Math.hypot(e.clientX - clampedX, e.clientY - clampedY);
        const intensity = dist <= spotlightRadius
          ? Math.max(0, 1 - dist / spotlightRadius)
          : 0;

        el.style.setProperty('--bento-x', `${x}px`);
        el.style.setProperty('--bento-y', `${y}px`);
        el.style.setProperty('--bento-intensity', intensity.toFixed(3));
      });
    };

    const handleMouseLeave = () => {
      const el = cardRef.current;
      if (el) el.style.setProperty('--bento-intensity', '0');
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [spotlightRadius]);

  const handleClick = (e) => {
    if (clickEffect && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const id = Date.now() + Math.random();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setRipples((prev) => [...prev, { id, x, y }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    }
    if (onClick) onClick(e);
  };

  return (
    <div
      ref={cardRef}
      onClick={handleClick}
      style={{ borderRadius: `${radius}px` }}
      className={cn('relative overflow-hidden', className)}
      {...props}
    >
      {/* Minimal border glow following cursor */}
      {enableBorderGlow && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-20"
          style={{
            opacity: 'var(--bento-intensity, 0)',
            borderRadius: `${radius}px`,
            padding: '1px',
            background: `radial-gradient(${spotlightRadius}px circle at var(--bento-x, 50%) var(--bento-y, 50%), rgba(34, 211, 238, 0.42), transparent 65%)`,
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />
      )}

      {/* Minimal inner spotlight following cursor */}
      {enableSpotlight && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-10"
          style={{
            opacity: 'var(--bento-intensity, 0)',
            background: `radial-gradient(${spotlightRadius}px circle at var(--bento-x, 50%) var(--bento-y, 50%), rgba(34, 211, 238, 0.08), transparent 70%)`,
          }}
        />
      )}

      {/* Click ripple effect */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="pointer-events-none absolute rounded-full bg-cyan-400/20 animate-ping z-10"
          style={{
            left: r.x - 24,
            top: r.y - 24,
            width: 48,
            height: 48,
          }}
        />
      ))}

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

export const MagicBento = ({
  children,
  columns = 4,
  rowHeight = 200,
  gap = 12,
  className = '',
}) => {
  return (
    <div
      className={cn('grid', className)}
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridAutoRows: `${rowHeight}px`,
        gap: `${gap}px`,
      }}
    >
      {children}
    </div>
  );
};

export default MagicBento;
