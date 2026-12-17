import React from 'react';

interface HudPanelProps {
  children: React.ReactNode;
  className?: string;
  accentCorner?: boolean;
  chamferSize?: 'sm' | 'md' | 'lg';
  elevated?: boolean;
}

export const HudPanel: React.FC<HudPanelProps> = ({
  children,
  className = '',
  accentCorner = false,
  chamferSize = 'md',
  elevated = false,
}) => {
  const chamferClass =
    chamferSize === 'sm' ? 'chamfer-sm' : chamferSize === 'lg' ? 'chamfer-lg' : 'chamfer-md';

  return (
    <div className={`relative group ${className}`}>
      {/* Outer clipped surface */}
      <div
        className={`relative h-full w-full ${chamferClass} theme-transition`}
        style={{
          backgroundColor: elevated ? 'var(--surface-elevated)' : 'var(--surface)',
          border: '1px solid var(--border)',
        }}
      >
        {/* Corner technical notches */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t border-r transition-colors duration-300"
          style={{ borderColor: accentCorner ? 'var(--accent)' : 'var(--border-strong)' }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l transition-colors duration-300"
          style={{ borderColor: accentCorner ? 'var(--accent)' : 'var(--border-strong)' }}
        />
        {children}
      </div>
    </div>
  );
};
