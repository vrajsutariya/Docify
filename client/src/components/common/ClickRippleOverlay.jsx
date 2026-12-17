import React, { useEffect, useState } from 'react';

/**
 * Single global pinpoint click circle ripple overlay.
 * Renders exactly one small cyan circle centered at the exact (clientX, clientY) click point.
 */
export const ClickRippleOverlay = () => {
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const id = `${Date.now()}-${Math.random()}`;
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 450);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden" aria-hidden="true">
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute w-3 h-3 rounded-full border border-cyan-400/80 bg-cyan-400/35 animate-pinpoint-ripple"
          style={{
            left: `${r.x}px`,
            top: `${r.y}px`,
          }}
        />
      ))}
    </div>
  );
};

export default ClickRippleOverlay;
