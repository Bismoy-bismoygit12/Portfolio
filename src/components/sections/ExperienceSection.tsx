import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import type { ExperienceItem } from '../../types/portfolio';
import { SectionHeader } from '../animations/SectionHeader';
import { HudPanel } from '../hud/HudPanel';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceSectionProps {
  experience: ExperienceItem[];
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ experience }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const routeContainerRef = useRef<HTMLDivElement | null>(null);
  const routeLineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !routeContainerRef.current || !routeLineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        routeLineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: routeContainerRef.current,
            start: 'top 75%',
            end: 'bottom 65%',
            scrub: 0.6,
          },
        }
      );
    }, routeContainerRef);

    return () => ctx.revert();
  }, [experience.length]);

  useEffect(() => {
    if (selectedIndex >= experience.length && experience.length > 0) {
      setSelectedIndex(0);
    }
  }, [experience.length, selectedIndex]);

  if (experience.length === 0) return null;

  const activeRole = experience[selectedIndex] || experience[0];

  return (
    <section
      id="experience"
      className="relative py-24 md:py-32 px-5 sm:px-8 lg:pl-36 lg:pr-16 border-t"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto w-full max-w-6xl" ref={routeContainerRef}>
        <SectionHeader
          index="05"
          kicker="CAREER TRAJECTORY"
          title="Experience & Leadership"
          subtitle="Select any waypoint to inspect responsibilities and contributions."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Technical Route Waypoints */}
          <div className="lg:col-span-5 relative pl-7 space-y-4">
            {/* Background static track */}
            <div
              className="absolute top-3 bottom-3 left-2.5 w-px"
              style={{ backgroundColor: 'var(--border)' }}
              aria-hidden="true"
            />
            {/* Animated scroll-drawn route line */}
            <div
              ref={routeLineRef}
              className="absolute top-3 bottom-3 left-2.5 w-px"
              style={{ backgroundColor: 'var(--accent)' }}
              aria-hidden="true"
            />

            {experience.map((item, idx) => {
              const selected = idx === selectedIndex;
              const code = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="relative w-full text-left group focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  {/* Waypoint Diamond */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[22px] top-5 h-3 w-3 rotate-45 border transition-colors duration-200"
                    style={{
                      backgroundColor: selected ? 'var(--accent)' : 'var(--bg)',
                      borderColor: selected ? 'var(--accent)' : 'var(--border-strong)',
                    }}
                  />

                  <div
                    className="chamfer-sm p-4 sm:p-5 transition-all duration-200"
                    style={{
                      backgroundColor: selected
                        ? 'var(--surface-elevated)'
                        : 'var(--surface)',
                      border: `1px solid ${
                        selected ? 'var(--accent)' : 'var(--border)'
                      }`,
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.625rem] uppercase tracking-[0.2em]">
                      <span style={{ color: selected ? 'var(--accent)' : 'var(--text-subtle)' }}>
                        ROLE {code} · {item.type.toUpperCase()}
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>{item.period}</span>
                    </div>

                    <div
                      className="mt-1.5 font-display text-sm uppercase tracking-[0.1em]"
                      style={{ color: 'var(--text)' }}
                    >
                      {item.role}
                    </div>
                    <div
                      className="mt-1 text-xs sm:text-sm"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {item.organization}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Waypoint Dossier */}
          <div className="lg:col-span-7">
            <HudPanel accentCorner chamferSize="lg">
              <div className="p-6 sm:p-8 min-h-[320px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRole.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div
                      className="pb-5 mb-6 border-b flex flex-wrap items-start justify-between gap-4"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <div>
                        <span
                          className="font-mono text-[0.6875rem] uppercase tracking-[0.22em]"
                          style={{ color: 'var(--accent)' }}
                        >
                          WAYPOINT {String(selectedIndex + 1).padStart(2, '0')} ·{' '}
                          {activeRole.type.toUpperCase()}
                        </span>
                        <h3
                          className="mt-1.5 font-display text-xl sm:text-2xl uppercase tracking-[0.1em]"
                          style={{ color: 'var(--text)' }}
                        >
                          {activeRole.role}
                        </h3>
                        <p
                          className="mt-1 text-sm sm:text-base"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {activeRole.organization}
                        </p>
                      </div>

                      <div
                        className="chamfer-sm px-3.5 py-1.5 font-mono text-xs tracking-[0.14em]"
                        style={{
                          backgroundColor: 'var(--bg)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--accent)',
                        }}
                      >
                        {activeRole.period}
                      </div>
                    </div>

                    <div>
                      <div
                        className="mb-4 font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                        style={{ color: 'var(--text-subtle)' }}
                      >
                        OPERATIONAL RESPONSIBILITIES
                      </div>
                      <ul className="space-y-3.5">
                        {activeRole.highlights.map((bullet, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-3 text-sm sm:text-base leading-relaxed"
                            style={{ color: 'var(--text)' }}
                          >
                            <span
                              className="font-mono text-[0.6875rem] tabular-nums mt-1 shrink-0"
                              style={{ color: 'var(--accent)' }}
                            >
                              {String(bIdx + 1).padStart(2, '0')}
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div
                  className="mt-8 pt-4 border-t flex items-center justify-between font-mono text-[0.625rem] uppercase tracking-[0.2em]"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-subtle)' }}
                >
                  <span>VERIFIED RECORD</span>
                  <span className="tabular-nums">
                    {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                    {String(experience.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </HudPanel>
          </div>
        </div>
      </div>
    </section>
  );
};
