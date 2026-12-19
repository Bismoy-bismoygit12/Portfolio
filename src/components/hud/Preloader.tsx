import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PreloaderProps {
  monogram: string;
  name: string;
  onComplete?: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ monogram, name, onComplete }) => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 780);
    return () => window.clearTimeout(timer);
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center gap-6">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <motion.svg
                viewBox="0 0 100 100"
                className="absolute inset-0 h-full w-full"
                initial={{ rotate: -45, opacity: 0.3 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              >
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="1"
                  strokeDasharray="6 4"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="37"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.2"
                  strokeDasharray="233"
                  initial={{ strokeDashoffset: 233 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                />
              </motion.svg>
              <span
                className="font-display text-lg tracking-[0.2em]"
                style={{ color: 'var(--text)' }}
              >
                {monogram}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1.5 text-center">
              <span
                className="font-mono text-[0.6875rem] uppercase tracking-[0.28em]"
                style={{ color: 'var(--accent)' }}
              >
                PORTFOLIO / 001
              </span>
              <span
                className="font-display text-xs uppercase tracking-[0.22em]"
                style={{ color: 'var(--text-muted)' }}
              >
                {name}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
