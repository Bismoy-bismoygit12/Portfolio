import React, { useRef, useState } from 'react';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  onClick,
  href,
  target,
  rel,
  type = 'button',
  variant = 'secondary',
  disabled = false,
  ariaLabel,
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled || window.innerWidth < 1024) return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const baseStyle: React.CSSProperties =
    variant === 'primary'
      ? {
          backgroundColor: 'var(--accent)',
          color: 'var(--accent-contrast)',
          border: '1px solid var(--accent)',
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }
      : variant === 'secondary'
      ? {
          backgroundColor: 'var(--surface)',
          color: 'var(--text)',
          border: '1px solid var(--border-strong)',
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }
      : {
          backgroundColor: 'transparent',
          color: 'var(--text)',
          border: '1px solid var(--border)',
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        };

  const sharedClass =
    `chamfer-sm inline-flex items-center justify-center gap-2.5 px-5 py-2.5 min-h-[42px] ` +
    `font-mono text-xs uppercase tracking-[0.16em] whitespace-nowrap shrink-0 ` +
    `transition-all duration-150 ease-out hover:brightness-110 active:scale-[0.98] ` +
    `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ` +
    `disabled:opacity-45 disabled:pointer-events-none ${className}`;

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={baseStyle}
        className={sharedClass}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      disabled={disabled}
      style={baseStyle}
      className={sharedClass}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
};
