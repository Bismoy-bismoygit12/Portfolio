import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Cpu, Layers, Smartphone, Mail } from 'lucide-react';
import type { PortfolioAbout, PortfolioStatistic } from '../../types/portfolio';
import { SectionHeader } from '../animations/SectionHeader';
import { AnimatedCounter } from '../animations/AnimatedCounter';
import { HudPanel } from '../hud/HudPanel';

interface AboutSectionProps {
  about: PortfolioAbout;
  statistics: PortfolioStatistic[];
}

const expertiseIconMap = {
  web: Code2,
  mobile: Smartphone,
  enterprise: Layers,
  algorithm: Cpu,
};

export const AboutSection: React.FC<AboutSectionProps> = ({ about, statistics }) => {
  return (
    <section
      id="about"
      className="relative py-24 md:py-32 px-5 sm:px-8 lg:pl-36 lg:pr-16 border-t"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeader
          index="02"
          kicker="DEVELOPER DOSSIER"
          title={about.heading}
        />

        {/* Asymmetric Dossier Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Narrative, Languages & Reference */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            {about.paragraphs.map((para, index) => (
              <p
                key={index}
                className="text-base md:text-[1.0625rem] leading-[1.75]"
                style={{ color: index === 0 ? 'var(--text)' : 'var(--text-muted)' }}
              >
                {para}
              </p>
            ))}

            {/* Communication Languages */}
            {about.languages.length > 0 && (
              <div
                className="pt-6 border-t grid grid-cols-2 gap-6"
                style={{ borderColor: 'var(--border)' }}
              >
                {about.languages.map((lang) => (
                  <div key={lang.id}>
                    <div
                      className="font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                      style={{ color: 'var(--text-subtle)' }}
                    >
                      LANGUAGE
                    </div>
                    <div
                      className="mt-1 font-display text-sm uppercase tracking-[0.12em]"
                      style={{ color: 'var(--text)' }}
                    >
                      {lang.name}
                    </div>
                    <div
                      className="mt-0.5 font-mono text-xs"
                      style={{ color: 'var(--accent)' }}
                    >
                      {lang.proficiency}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reference Plate */}
            {about.reference && (
              <HudPanel className="mt-6" chamferSize="sm">
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div
                      className="font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                      style={{ color: 'var(--accent)' }}
                    >
                      PROFESSIONAL REFERENCE
                    </div>
                    <div
                      className="mt-1 font-display text-sm tracking-[0.08em]"
                      style={{ color: 'var(--text)' }}
                    >
                      {about.reference.name}
                    </div>
                    <div
                      className="text-xs mt-0.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {about.reference.role}
                    </div>
                  </div>
                  <a
                    href={`mailto:${about.reference.email}`}
                    className="inline-flex min-h-9 items-center gap-2 font-mono text-xs hover:underline underline-offset-4 break-all"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{about.reference.email}</span>
                  </a>
                </div>
              </HudPanel>
            )}
          </motion.div>

          {/* Right: 3 Metrics + 4 Core Expertise Plates */}
          <div className="lg:col-span-6 space-y-8">
            {/* Three Animated Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {statistics.map((stat, idx) => (
                <HudPanel key={stat.id} accentCorner={idx === 0} chamferSize="sm">
                  <div className="p-5 flex flex-col justify-between h-full">
                    <div
                      className="font-mono text-[0.625rem] uppercase tracking-[0.2em]"
                      style={{ color: 'var(--text-subtle)' }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div
                      className="mt-3 font-display text-3xl md:text-4xl tracking-tight"
                      style={{ color: 'var(--accent)' }}
                    >
                      <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    </div>
                    <div
                      className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] leading-snug"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {stat.label}
                    </div>
                  </div>
                </HudPanel>
              ))}
            </div>

            {/* Core Expertise Grid */}
            <div>
              <div
                className="mb-4 font-mono text-[0.6875rem] uppercase tracking-[0.22em]"
                style={{ color: 'var(--text-subtle)' }}
              >
                CORE EXPERTISE
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
                {about.coreExpertise.map((item, idx) => {
                  const Icon = expertiseIconMap[item.iconKey] || Code2;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, delay: idx * 0.06 }}
                    >
                      <HudPanel chamferSize="sm">
                        <div className="p-5 h-full">
                          <div className="flex items-center gap-3 mb-3">
                            <Icon className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                            <h3
                              className="min-w-0 font-display text-xs uppercase tracking-[0.14em] break-words"
                              style={{ color: 'var(--text)' }}
                            >
                              {item.title}
                            </h3>
                          </div>
                          <p
                            className="text-xs sm:text-sm leading-relaxed"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {item.description}
                          </p>
                        </div>
                      </HudPanel>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
