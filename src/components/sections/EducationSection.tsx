import React from 'react';
import { motion } from 'framer-motion';
import type { EducationItem } from '../../types/portfolio';
import { SectionHeader } from '../animations/SectionHeader';
import { HudPanel } from '../hud/HudPanel';

interface EducationSectionProps {
  education: EducationItem[];
}

export const EducationSection: React.FC<EducationSectionProps> = ({ education }) => {
  if (education.length === 0) return null;

  return (
    <section
      id="education"
      className="relative py-24 md:py-32 px-5 sm:px-8 lg:pl-36 lg:pr-16 border-t"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeader
          index="06"
          kicker="ACADEMIC RECORD"
          title="Education"
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {education.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              <HudPanel accentCorner={idx === 0} chamferSize="md" className="h-full">
                <div className="p-6 sm:p-7 h-full flex flex-col md:max-lg:flex-row md:max-lg:items-end justify-between gap-8">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[0.625rem] uppercase tracking-[0.22em]">
                      <span style={{ color: 'var(--accent)' }}>{String(idx + 1).padStart(2, '0')}</span>
                      <span style={{ color: 'var(--text-subtle)' }}>{item.period}</span>
                    </div>

                    <h3
                      className="mt-4 font-display text-base sm:text-lg lg:text-base xl:text-lg uppercase tracking-[0.08em] leading-snug break-words hyphens-auto"
                      style={{ color: 'var(--text)' }}
                    >
                      {item.degree}
                    </h3>

                    <p
                      className="mt-2.5 text-sm leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {item.institution}
                    </p>
                  </div>

                  {/* Large Typographic GPA / Graduation Highlight */}
                  <div
                    className="pt-5 border-t"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div
                      className="font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                      style={{ color: 'var(--text-subtle)' }}
                    >
                      {item.highlightLabel}
                    </div>
                    <div
                      className="mt-1 font-display text-3xl sm:text-4xl tabular-nums tracking-tight"
                      style={{ color: 'var(--accent)' }}
                    >
                      {item.highlightValue}
                    </div>
                  </div>
                </div>
              </HudPanel>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
