import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, Github, Maximize2, X } from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';
import { SectionHeader } from '../animations/SectionHeader';
import { HudPanel } from '../hud/HudPanel';
import { MagneticButton } from '../animations/MagneticButton';
import { ProjectSchematic } from './ProjectSchematic';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ projects }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [drawerProject, setDrawerProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (activeIndex >= projects.length && projects.length > 0) {
      setActiveIndex(0);
    }
  }, [projects.length, activeIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (projects.length === 0) {
    return null;
  }

  const activeProject = projects[activeIndex] || projects[0];
  const formattedIndex = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(projects.length).padStart(2, '0');

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? projects.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === projects.length - 1 ? 0 : prev + 1));
  };

  return (
    <section
      id="projects"
      className="relative py-24 md:py-32 px-5 sm:px-8 lg:pl-36 lg:pr-16 border-t"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader
            index="04"
            kicker="PREVIEWING PROJECT"
            title="Featured Projects"
            subtitle="Select any system index to inspect architecture, key capabilities, and stack."
          />

          {/* Stepper Controls */}
          <div className="mb-10 md:mb-14 flex items-center gap-3 shrink-0">
            <span
              className="font-mono text-xs tabular-nums tracking-[0.22em]"
              style={{ color: 'var(--accent)' }}
            >
              {formattedIndex} / {formattedTotal}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous project"
              className="chamfer-sm h-10 w-10 inline-flex items-center justify-center transition-colors hover:border-[var(--accent)]"
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next project"
              className="chamfer-sm h-10 w-10 inline-flex items-center justify-center transition-colors hover:border-[var(--accent)]"
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Numbered Project Rail (01–06) */}
          <div
            className="lg:col-span-4 flex flex-row lg:flex-col gap-2.5 overflow-x-auto pb-2 lg:pb-0 hud-scroll-strip"
            role="tablist"
            aria-label="Project selector"
          >
            {projects.map((proj, idx) => {
              const selected = idx === activeIndex;
              const code = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className="chamfer-sm shrink-0 min-w-[210px] lg:min-w-0 lg:w-full px-4 py-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{
                    backgroundColor: selected
                      ? 'var(--surface-elevated)'
                      : 'var(--surface)',
                    border: `1px solid ${
                      selected ? 'var(--accent)' : 'var(--border)'
                    }`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[0.625rem] tabular-nums tracking-[0.22em]"
                      style={{
                        color: selected ? 'var(--accent)' : 'var(--text-subtle)',
                      }}
                    >
                      {code} · {proj.role.toUpperCase()}
                    </span>
                  </div>
                  <div
                    className="mt-1 font-display text-xs sm:text-sm uppercase tracking-[0.1em] truncate lg:whitespace-normal lg:break-words"
                    style={{
                      color: selected ? 'var(--text)' : 'var(--text-muted)',
                    }}
                  >
                    {proj.title}
                  </div>
                  <div
                    className="mt-0.5 text-xs truncate"
                    style={{ color: 'var(--text-subtle)' }}
                  >
                    {proj.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Cinematic Project Preview Stage */}
          <div className="lg:col-span-8">
            <HudPanel accentCorner chamferSize="lg" className="h-full">
              <div className="flex flex-col h-full">
                {/* Visual Preview Canvas */}
                <div
                  className="relative h-60 sm:h-72 border-b overflow-hidden"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeProject.id}
                      initial={{ opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.01 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full w-full"
                    >
                      <ProjectSchematic project={activeProject} />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Details Panel */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeProject.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span
                          className="font-mono text-[0.6875rem] uppercase tracking-[0.22em]"
                          style={{ color: 'var(--accent)' }}
                        >
                          {formattedIndex} — {activeProject.subtitle}
                        </span>
                        <span
                          className="font-mono text-[0.6875rem] uppercase tracking-[0.2em]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          ROLE: {activeProject.role}
                        </span>
                      </div>

                      <h3
                        className="font-display text-2xl sm:text-3xl uppercase tracking-[0.1em]"
                        style={{ color: 'var(--text)' }}
                      >
                        {activeProject.title}
                      </h3>

                      <p
                        className="mt-3 text-sm sm:text-base leading-relaxed"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {activeProject.description}
                      </p>

                      {/* Key Features & Tech Stack Split */}
                      <div
                        className="mt-6 pt-5 border-t grid grid-cols-1 md:grid-cols-2 gap-6"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <div>
                          <div
                            className="mb-2.5 font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                            style={{ color: 'var(--text-subtle)' }}
                          >
                            KEY FEATURES
                          </div>
                          <ul className="space-y-2">
                            {activeProject.features.map((feat, fIdx) => (
                              <li
                                key={fIdx}
                                className="flex items-start gap-2.5 text-xs sm:text-sm"
                                style={{ color: 'var(--text)' }}
                              >
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0"
                                  style={{ backgroundColor: 'var(--accent)' }}
                                />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div
                            className="mb-2.5 font-mono text-[0.625rem] uppercase tracking-[0.22em]"
                            style={{ color: 'var(--text-subtle)' }}
                          >
                            TECH STACK
                          </div>
                          <div
                            className="flex flex-wrap items-center font-mono text-xs leading-loose"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {activeProject.techStack.map((tech, tIdx) => (
                              <React.Fragment key={tech}>
                                {tIdx > 0 && (
                                  <span className="mx-2" style={{ color: 'var(--accent)' }}>
                                    /
                                  </span>
                                )}
                                <span style={{ color: 'var(--text)' }}>{tech}</span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Action Controls (Hide unavailable GitHub/Live URLs) */}
                  <div
                    className="mt-7 pt-5 border-t flex flex-wrap items-center gap-3"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <MagneticButton
                      variant="primary"
                      onClick={() => setDrawerProject(activeProject)}
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>VIEW DETAILS</span>
                    </MagneticButton>

                    {activeProject.githubUrl && (
                      <MagneticButton
                        variant="secondary"
                        href={activeProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>VIEW GITHUB</span>
                      </MagneticButton>
                    )}

                    {activeProject.liveUrl && (
                      <MagneticButton
                        variant="secondary"
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>LIVE DEMO</span>
                      </MagneticButton>
                    )}
                  </div>
                </div>
              </div>
            </HudPanel>
          </div>
        </div>
      </div>

      {/* Expanded Project Details Drawer */}
      <AnimatePresence>
        {drawerProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex justify-end backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(10, 8, 6, 0.72)' }}
            onClick={() => setDrawerProject(null)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              data-lenis-prevent
              aria-label={`${drawerProject.title} technical dossier`}
              className="relative h-full w-full max-w-2xl overflow-y-auto border-l p-6 sm:p-10"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text)',
              }}
            >
              <div
                className="flex items-center justify-between pb-5 mb-6 border-b"
                style={{ borderColor: 'var(--border)' }}
              >
                <span
                  className="font-mono text-xs uppercase tracking-[0.22em]"
                  style={{ color: 'var(--accent)' }}
                >
                  PROJECT DOSSIER // {drawerProject.role.toUpperCase()}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerProject(null)}
                  aria-label="Close project details"
                  className="chamfer-sm h-9 w-9 inline-flex items-center justify-center border hover:border-[var(--accent)]"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className="h-56 sm:h-64 w-full border mb-6 overflow-hidden"
                style={{ borderColor: 'var(--border)' }}
              >
                <ProjectSchematic project={drawerProject} />
              </div>

              <div
                className="font-mono text-xs uppercase tracking-[0.2em]"
                style={{ color: 'var(--text-muted)' }}
              >
                {drawerProject.subtitle}
              </div>
              <h3
                className="mt-1 font-display text-2xl sm:text-3xl uppercase tracking-[0.1em]"
                style={{ color: 'var(--text)' }}
              >
                {drawerProject.title}
              </h3>

              <div className="mt-6 space-y-6">
                <div>
                  <h4
                    className="font-mono text-[0.6875rem] uppercase tracking-[0.22em] mb-2"
                    style={{ color: 'var(--accent)' }}
                  >
                    OVERVIEW
                  </h4>
                  <p
                    className="text-sm sm:text-base leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {drawerProject.description}
                  </p>
                </div>

                {drawerProject.contribution && (
                  <div>
                    <h4
                      className="font-mono text-[0.6875rem] uppercase tracking-[0.22em] mb-2"
                      style={{ color: 'var(--accent)' }}
                    >
                      MY CONTRIBUTION
                    </h4>
                    <p
                      className="text-sm sm:text-base leading-relaxed"
                      style={{ color: 'var(--text)' }}
                    >
                      {drawerProject.contribution}
                    </p>
                  </div>
                )}

                <div>
                  <h4
                    className="font-mono text-[0.6875rem] uppercase tracking-[0.22em] mb-2.5"
                    style={{ color: 'var(--accent)' }}
                  >
                    KEY CAPABILITIES
                  </h4>
                  <ul className="space-y-2">
                    {drawerProject.features.map((feat, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0"
                          style={{ backgroundColor: 'var(--accent)' }}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4
                    className="font-mono text-[0.6875rem] uppercase tracking-[0.22em] mb-2.5"
                    style={{ color: 'var(--accent)' }}
                  >
                    TECHNOLOGY ARCHITECTURE
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {drawerProject.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="chamfer-sm px-3 py-1.5 font-mono text-xs"
                        style={{
                          backgroundColor: 'var(--surface)',
                          border: '1px solid var(--border)',
                          color: 'var(--text)',
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {(drawerProject.githubUrl || drawerProject.liveUrl) && (
                  <div
                    className="pt-6 border-t flex flex-wrap gap-3"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    {drawerProject.githubUrl && (
                      <MagneticButton
                        variant="primary"
                        href={drawerProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>VIEW GITHUB</span>
                      </MagneticButton>
                    )}
                    {drawerProject.liveUrl && (
                      <MagneticButton
                        variant="secondary"
                        href={drawerProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>LIVE DEMO</span>
                      </MagneticButton>
                    )}
                  </div>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
