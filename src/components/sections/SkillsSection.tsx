import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { SkillCategory } from '../../types/portfolio';
import { SectionHeader } from '../animations/SectionHeader';
import { HudPanel } from '../hud/HudPanel';

interface SkillsSectionProps {
  categories: SkillCategory[];
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ categories }) => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    categories[0]?.id || ''
  );

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) || categories[0];

  const totalSkills = categories.reduce((sum, cat) => sum + cat.skills.length, 0);

  return (
    <section
      id="skills"
      className="relative py-24 md:py-32 px-5 sm:px-8 lg:pl-36 lg:pr-16 border-t"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader
            index="03"
            kicker="TECHNICAL LOADOUT"
            title="Skills & Stack"
            subtitle={`Verified toolkit across ${categories.length} engineering disciplines (${totalSkills} technologies).`}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Category Navigation Rail */}
          <div
            className="lg:col-span-4 flex flex-row lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 hud-scroll-strip"
            role="tablist"
            aria-label="Skill categories"
          >
            {categories.map((cat, idx) => {
              const selected = cat.id === activeCategory?.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategoryId(cat.id)}
                  className="chamfer-sm shrink-0 lg:w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{
                    backgroundColor: selected
                      ? 'var(--surface-elevated)'
                      : 'var(--surface)',
                    border: `1px solid ${
                      selected ? 'var(--accent)' : 'var(--border)'
                    }`,
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="font-mono text-[0.6875rem] tabular-nums"
                      style={{
                        color: selected ? 'var(--accent)' : 'var(--text-subtle)',
                      }}
                    >
                      {cat.code || String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="font-display text-xs uppercase tracking-[0.12em] whitespace-nowrap lg:whitespace-normal lg:break-words"
                      style={{
                        color: selected ? 'var(--text)' : 'var(--text-muted)',
                      }}
                    >
                      {cat.name}
                    </span>
                  </div>
                  <span
                    className="font-mono text-[0.6875rem] tabular-nums shrink-0"
                    style={{ color: 'var(--text-subtle)' }}
                  >
                    {cat.skills.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Category Loadout Viewing Area */}
          <div className="lg:col-span-8">
            <HudPanel accentCorner chamferSize="lg">
              <div className="p-6 sm:p-8 min-h-[300px] flex flex-col justify-between">
                {activeCategory ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCategory.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div
                        className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <div>
                          <span
                            className="font-mono text-[0.625rem] uppercase tracking-[0.24em]"
                            style={{ color: 'var(--accent)' }}
                          >
                            DISCIPLINE {activeCategory.code}
                          </span>
                          <h3
                            className="mt-1 font-display text-lg sm:text-xl uppercase tracking-[0.14em]"
                            style={{ color: 'var(--text)' }}
                          >
                            {activeCategory.name}
                          </h3>
                        </div>
                        <span
                          className="font-mono text-xs tabular-nums uppercase tracking-[0.18em]"
                          style={{ color: 'var(--text-subtle)' }}
                        >
                          {activeCategory.skills.length} MODULES
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                        {activeCategory.skills.map((skill, sIdx) => (
                          <motion.div
                            key={skill}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.26,
                              delay: sIdx * 0.04,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="chamfer-sm px-4 py-3.5 flex items-center justify-between gap-3 transition-colors duration-150 hover:border-[var(--accent)]"
                            style={{
                              backgroundColor: 'var(--bg)',
                              border: '1px solid var(--border)',
                            }}
                          >
                            <span
                              className="font-sans text-sm font-medium"
                              style={{ color: 'var(--text)' }}
                            >
                              {skill}
                            </span>
                            <span
                              className="font-mono text-[0.625rem] tabular-nums"
                              style={{ color: 'var(--accent)' }}
                            >
                              {String(sIdx + 1).padStart(2, '0')}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                    No skill categories available.
                  </p>
                )}

                {/* Complete Index Summary Footer */}
                <div
                  className="mt-8 pt-4 border-t flex flex-wrap items-center justify-between gap-2 font-mono text-[0.625rem] uppercase tracking-[0.2em]"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-subtle)' }}
                >
                  <span>LOADOUT VERIFIED</span>
                  <span className="tabular-nums">TOTAL SKILLS: {totalSkills}</span>
                </div>
              </div>
            </HudPanel>
          </div>
        </div>
      </div>
    </section>
  );
};
