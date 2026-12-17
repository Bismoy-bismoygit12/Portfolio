import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../hooks/useTheme';

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export const AtmosphereCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const isMobile = width < 768;
    const count = isMobile ? 16 : 38;
    const particles: DustParticle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.12 + Math.random() * 0.25,
      vy: (Math.random() - 0.5) * 0.14,
      size: 0.9 + Math.random() * 1.6,
      alpha: 0.1 + Math.random() * 0.28,
    }));

    const colorRgb =
      theme === 'night'
        ? '224, 152, 63'
        : theme === 'dune'
        ? '181, 101, 29'
        : '231, 197, 143';

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > width + 10) p.x = -10;
        if (p.y > height + 10) p.y = -10;
        if (p.y < -10) p.y = height + 10;

        ctx.fillStyle = `rgba(${colorRgb}, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Radial ambient haze */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ background: 'var(--atmosphere-radial)' }}
      />
      {/* Subtle architectural coordinate grid */}
      <div className="hud-grid-bg absolute inset-0 opacity-60" />
      {/* Fine mineral grain */}
      <div className="hud-grain absolute inset-0" />
      {/* Drifting desert dust particles */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
