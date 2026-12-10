import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Interactive background particle network.
 * Glowing cyan, blue, and occasional white particles float gently upward,
 * connect to nearby particles, and connect with lines to the mouse cursor on hover.
 */
export const ParticleNetworkBackground = ({ className = '' }) => {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const paletteDark = [
      'rgba(34, 211, 238, 0.72)',  // cyan
      'rgba(56, 189, 248, 0.65)',  // sky blue
      'rgba(6, 182, 212, 0.7)',    // teal-cyan
      'rgba(255, 255, 255, 0.55)', // occasional white
    ];
    const paletteLight = [
      'rgba(6, 182, 212, 0.5)',
      'rgba(2, 132, 199, 0.45)',
      'rgba(14, 165, 233, 0.45)',
    ];

    const particleCount = Math.min(
      65,
      Math.max(32, Math.floor((window.innerWidth * window.innerHeight) / 24000))
    );

    const particles = Array.from({ length: particleCount }, (_, idx) => {
      const palette = isDark ? paletteDark : paletteLight;
      const color = idx % 7 === 0 && isDark ? palette[3] : palette[idx % 3];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(0.18 + Math.random() * 0.38), // gentle upward float
        radius: 1.3 + Math.random() * 1.7,
        color,
      };
    });

    const mouse = { x: null, y: null };
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const maxLinkDist = 130;
    const mouseLinkDist = 175;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const lineRgb = isDark ? '34, 211, 238' : '6, 182, 212';

      // Update and draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        // Horizontal bounce, vertical wrap-around for continuous upward float
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        } else if (p.y > height + 10) {
          p.y = -10;
        }

        // Subtle attraction toward mouse cursor
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 14 && dist < mouseLinkDist) {
            p.x += (dx / dist) * 0.25;
            p.y += (dy / dist) * 0.25;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxLinkDist) {
            const alpha = (1 - dist / maxLinkDist) * (isDark ? 0.22 : 0.18);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Connect particles to mouse cursor on hover
        if (mouse.x !== null && mouse.y !== null) {
          const p = particles[i];
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouseLinkDist) {
            const alpha = (1 - dist / mouseLinkDist) * (isDark ? 0.55 : 0.42);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
};

export default ParticleNetworkBackground;
