import React, { useEffect, useRef, useState } from 'react';

export const ReticleCursor: React.FC = () => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  // Read inside the animation loop so hover changes never restart the effect
  const activeRef = useRef(false);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced || window.innerWidth < 1024) {
      document.body.classList.remove('hud-cursor-active');
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.body.classList.add('hud-cursor-active');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = e.target as HTMLElement | null;
      const interactive = Boolean(
        el?.closest('a, button, [role="button"], input, textarea, select, [data-cursor="interactive"]')
      );
      if (interactive !== activeRef.current) {
        activeRef.current = interactive;
        setActive(interactive);
      }
    };

    const render = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${
          activeRef.current ? 1.45 : 1
        })`;
      }
      if (innerRef.current) {
        innerRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(render);

    return () => {
      document.body.classList.remove('hud-cursor-active');
      window.removeEventListener('mousemove', onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90]" aria-hidden="true">
      <div
        ref={outerRef}
        className="fixed top-0 left-0 h-8 w-8 rounded-full border transition-[border-color,width,height] duration-150"
        style={{
          borderColor: active ? 'var(--accent)' : 'var(--border-strong)',
          opacity: 0.85,
        }}
      >
        <span
          className="absolute -top-1 left-1/2 h-1.5 w-px -translate-x-1/2"
          style={{ backgroundColor: 'var(--accent)' }}
        />
        <span
          className="absolute -bottom-1 left-1/2 h-1.5 w-px -translate-x-1/2"
          style={{ backgroundColor: 'var(--accent)' }}
        />
        <span
          className="absolute top-1/2 -left-1 h-px w-1.5 -translate-y-1/2"
          style={{ backgroundColor: 'var(--accent)' }}
        />
        <span
          className="absolute top-1/2 -right-1 h-px w-1.5 -translate-y-1/2"
          style={{ backgroundColor: 'var(--accent)' }}
        />
      </div>
      <div
        ref={innerRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: 'var(--accent)' }}
      />
    </div>
  );
};
