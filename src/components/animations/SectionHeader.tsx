import React from 'react';
import { motion } from 'framer-motion';

interface SectionHeaderProps {
  index: string;
  kicker: string;
  title: string;
  subtitle?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  kicker,
  title,
  subtitle,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mb-10 md:mb-14"
    >
      <div className="mb-3 flex items-center gap-3 font-mono text-[0.6875rem] uppercase tracking-[0.24em]">
        <span className="tabular-nums" style={{ color: 'var(--accent)' }}>
          {index}
        </span>
        <span className="h-px w-8" style={{ backgroundColor: 'var(--border-strong)' }} />
        <span style={{ color: 'var(--text-muted)' }}>{kicker}</span>
      </div>

      <h2
        className="font-display text-2xl sm:text-3xl md:text-4xl uppercase tracking-[0.12em] leading-tight text-balance"
        style={{ color: 'var(--text)' }}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className="mt-3 max-w-2xl text-sm md:text-base leading-relaxed"
          style={{ color: 'var(--text-muted)' }}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};
