import React, { useEffect, useRef } from 'react';

/**
 * Autonomous flowing Ribbons animation (no hover required).
 * Renders smooth tapered cyan/teal ribbons using HTML5 Canvas.
 */
export const Ribbons = ({
  colors = ['#0284C7', '#06B6D4', '#22D3EE', '#67E8F9'],
  thickness = 30,
  length = 1.4,
  className = '',
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const pointCount = Math.max(24, Math.round(36 * length));
    const ribbons = colors.map((color, idx) => {
      const points = Array.from({ length: pointCount }, () => ({
        x: width / 2,
        y: height / 2,
      }));
      return {
        color,
        points,
        phase: (idx * Math.PI * 2) / colors.length,
        speedX: 0.9 + idx * 0.14,
        speedY: 1.15 + idx * 0.11,
        radiusFactor: 0.28 + idx * 0.045,
        widthFactor: 1 - idx * 0.12,
      };
    });

    const mouse = { x: null, y: null, active: false };
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const handleMouseLeave = () => {
      mouse.active = false;
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    let t = 0;
    const render = () => {
      t += 0.025;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const rx = Math.min(width, height) * 0.36;
      const ry = Math.min(width, height) * 0.24;

      ribbons.forEach((ribbon) => {
        // Autonomous orbital / Lissajous target around the center
        let targetX =
          cx +
          Math.cos(t * ribbon.speedX + ribbon.phase) * rx * (1 + 0.25 * Math.sin(t * 0.7 + ribbon.phase));
        let targetY =
          cy +
          Math.sin(t * ribbon.speedY + ribbon.phase) * ry * (1 + 0.25 * Math.cos(t * 0.6 + ribbon.phase));

        if (mouse.active && mouse.x !== null && mouse.y !== null) {
          targetX = targetX * 0.75 + mouse.x * 0.25;
          targetY = targetY * 0.75 + mouse.y * 0.25;
        }

        // Smooth spring follow for head, chain follow for tail
        const head = ribbon.points[0];
        head.x += (targetX - head.x) * 0.14;
        head.y += (targetY - head.y) * 0.14;

        for (let i = 1; i < ribbon.points.length; i++) {
          const prev = ribbon.points[i - 1];
          const curr = ribbon.points[i];
          curr.x += (prev.x - curr.x) * 0.34;
          curr.y += (prev.y - curr.y) * 0.34;
        }

        // Draw tapered glowing ribbon segments
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = ribbon.color;
        ctx.shadowBlur = 18;

        for (let i = 0; i < ribbon.points.length - 1; i++) {
          const p0 = ribbon.points[i];
          const p1 = ribbon.points[i + 1];
          const progress = 1 - i / (ribbon.points.length - 1);
          const segWidth = Math.max(1.5, thickness * ribbon.widthFactor * Math.pow(progress, 1.35));

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = ribbon.color;
          ctx.globalAlpha = 0.18 + progress * 0.65;
          ctx.lineWidth = segWidth;
          ctx.stroke();
        }
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [colors, thickness, length]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
};

export default Ribbons;
