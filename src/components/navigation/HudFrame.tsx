import React, { useState } from 'react';
import { Menu, X, Lock, ChevronLeft, ChevronRight } from 'lucide-react';
import { THEMES } from '../../themes/themes';
import { useTheme } from '../../hooks/useTheme';

export interface HudSectionNavItem {
  id: string;
  code: string;
  label: string;
}

export const PORTFOLIO_SECTIONS: HudSectionNavItem[] = [
  { id: 'home', code: '01', label: 'HOME' },
  { id: 'about', code: '02', label: 'ABOUT' },
  { id: 'skills', code: '03', label: 'SKILLS' },
  { id: 'projects', code: '04', label: 'PROJECTS' },
  { id: 'experience', code: '05', label: 'EXPERIENCE' },
  { id: 'education', code: '06', label: 'EDUCATION' },
  { id: 'arcade', code: '07', label: 'ARCADE' },
  { id: 'contact', code: '08', label: 'CONTACT' },
];

interface HudFrameProps {
  monogram: string;
  name: string;
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
  isPreviewDraft?: boolean;
  onExitPreview?: () => void;
}

export const HudFrame: React.FC<HudFrameProps> = ({
  monogram,
  name,
  activeSection,
  onNavigateSection,
  onOpenAdmin,
  isPreviewDraft = false,
  onExitPreview,
}) => {
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeIndex = Math.max(
    0,
    PORTFOLIO_SECTIONS.findIndex((s) => s.id === activeSection)
  );
  const currentItem = PORTFOLIO_SECTIONS[activeIndex] || PORTFOLIO_SECTIONS[0];

  const handleStep = (delta: number) => {
    const nextIdx = Math.min(
      PORTFOLIO_SECTIONS.length - 1,
      Math.max(0, activeIndex + delta)
    );
    onNavigateSection(PORTFOLIO_SECTIONS[nextIdx].id);
  };

  return (
    <>
      {/* Desktop Outer Technical Perimeter Frame */}
      <div
        className="pointer-events-none fixed inset-3 z-30 hidden lg:block"
        aria-hidden="true"
      >
        <div
          className="h-full w-full border theme-transition"
          style={{ borderColor: 'var(--border)' }}
        />
        {/* Four angular corner brackets */}
        <span
          className="absolute -top-px -left-px h-5 w-5 border-t-2 border-l-2"
          style={{ borderColor: 'var(--accent)' }}
        />
        <span
          className="absolute -top-px -right-px h-5 w-5 border-t-2 border-r-2"
          style={{ borderColor: 'var(--accent)' }}
        />
        <span
          className="absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2"
          style={{ borderColor: 'var(--accent)' }}
        />
        <span
          className="absolute -bottom-px -right-px h-5 w-5 border-b-2 border-r-2"
          style={{ borderColor: 'var(--accent)' }}
        />
      </div>

      {/* Persistent Top HUD Header (Single-row, <= 15% mobile height) */}
      <header
        className="fixed top-0 right-0 left-0 z-40 h-14 md:h-16 px-3 min-[380px]:px-4 md:px-8 flex items-center justify-between gap-2 min-[380px]:gap-4 hud-safe-x border-b backdrop-blur-md theme-transition lg:top-3 lg:right-3 lg:left-3"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 84%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Zone 1: Identity Monogram & Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateSection('home')}
          className="flex min-w-0 items-center gap-2 min-[380px]:gap-3 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          <span
            className="chamfer-sm flex h-9 w-9 shrink-0 items-center justify-center font-display text-xs tracking-wider"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border-strong)',
              color: 'var(--accent)',
            }}
          >
            {monogram}
          </span>
          <span
            className="hidden min-[350px]:inline truncate font-display text-[0.6875rem] min-[380px]:text-xs md:text-sm uppercase tracking-[0.14em] min-[380px]:tracking-[0.2em]"
            style={{ color: 'var(--text)' }}
          >
            {name}
          </span>
        </button>

        {/* Zone 2: Active Sector Indicator (Desktop) */}
        <div className="hidden min-[900px]:flex items-center gap-3 font-mono text-[0.6875rem] uppercase tracking-[0.22em] whitespace-nowrap shrink-0">
          <span style={{ color: 'var(--text-subtle)' }}>CURRENT POSITION</span>
          <span style={{ color: 'var(--border-strong)' }}>/</span>
          <span style={{ color: 'var(--accent)' }}>
            {currentItem.code} — {currentItem.label}
          </span>
        </div>

        {/* Zone 3: 3-Position Theme Switcher + Admin / Mobile Menu */}
        <div className="flex items-center gap-1.5 min-[380px]:gap-2 md:gap-3 shrink-0">
          <div
            role="group"
            aria-label="Theme selector"
            className="chamfer-sm flex items-center p-0.5"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            {THEMES.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id)}
                  aria-pressed={active}
                  className="min-h-8 min-w-8 px-2 md:px-2.5 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] transition-colors duration-200 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.code}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenAdmin}
            title="Admin CMS"
            aria-label="Open Admin CMS"
            className="chamfer-sm hidden sm:inline-flex h-9 w-9 items-center justify-center transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
            }}
          >
            <Lock className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="chamfer-sm inline-flex lg:hidden h-9 w-9 items-center justify-center"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
            }}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Draft Preview Banner when previewing unpublished CMS changes */}
      {isPreviewDraft && (
        <div
          className="fixed top-14 md:top-16 lg:top-[4.75rem] left-1/2 -translate-x-1/2 z-40 chamfer-sm max-w-[calc(100vw-1.5rem)] px-4 py-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center font-mono text-[0.6875rem] uppercase tracking-[0.16em] shadow-md"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-contrast)',
          }}
        >
          <span>DRAFT PREVIEW — UNPUBLISHED</span>
          {onExitPreview && (
            <button
              type="button"
              onClick={onExitPreview}
              className="underline underline-offset-2 font-semibold whitespace-nowrap"
            >
              Return to CMS
            </button>
          )}
        </div>
      )}

      {/* Left Numbered Navigation Rail (Desktop) */}
      <nav
        aria-label="Section navigation"
        className="fixed left-7 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col gap-2"
      >
        {PORTFOLIO_SECTIONS.map((item) => {
          const isActive = item.id === activeSection;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateSection(item.id)}
              className="group flex items-center gap-2.5 py-1 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <span
                className="h-px transition-all duration-200"
                style={{
                  width: isActive ? '22px' : '10px',
                  backgroundColor: isActive ? 'var(--accent)' : 'var(--border-strong)',
                }}
              />
              <span
                className="font-mono text-[0.625rem] tracking-[0.2em] tabular-nums transition-colors duration-200"
                style={{
                  color: isActive ? 'var(--accent)' : 'var(--text-subtle)',
                }}
              >
                {item.code}
              </span>
              <span
                className={`font-mono text-[0.625rem] tracking-[0.2em] transition-all duration-200 ${
                  isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-1 group-hover:opacity-80 group-hover:translate-x-0'
                }`}
                style={{ color: isActive ? 'var(--text)' : 'var(--text-muted)' }}
              >
                — {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Minimal Tab Strip (Desktop) */}
      <div
        className="fixed bottom-3 right-3 left-3 z-30 hidden lg:flex items-center justify-between h-10 px-6 border-t backdrop-blur-md theme-transition"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 86%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex items-center gap-1 overflow-x-auto">
          {PORTFOLIO_SECTIONS.map((item) => {
            const isActive = item.id === activeSection;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateSection(item.id)}
                className="px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.18em] whitespace-nowrap transition-colors duration-150"
                style={{
                  color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                  borderBottom: isActive ? '1px solid var(--accent)' : '1px solid transparent',
                }}
              >
                {item.code} {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="font-mono text-[0.625rem] tabular-nums tracking-[0.2em]"
            style={{ color: 'var(--text-subtle)' }}
          >
            {currentItem.code} / 0{PORTFOLIO_SECTIONS.length}
          </span>
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={activeIndex === 0}
            aria-label="Previous section"
            className="p-1 transition-colors disabled:opacity-30 hover:text-[var(--accent)]"
            style={{ color: 'var(--text-muted)' }}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={activeIndex === PORTFOLIO_SECTIONS.length - 1}
            aria-label="Next section"
            className="p-1 transition-colors disabled:opacity-30 hover:text-[var(--accent)]"
            style={{ color: 'var(--text-muted)' }}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile Compact Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 top-14 md:top-16 z-40 flex flex-col justify-between gap-6 overflow-y-auto overscroll-contain p-5 sm:p-6 lg:hidden backdrop-blur-lg hud-safe-x hud-safe-bottom"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg) 96%, transparent)',
          }}
        >
          <nav className="grid grid-cols-1 landscape:grid-cols-2 gap-2" aria-label="Mobile section navigation">
            {PORTFOLIO_SECTIONS.map((item) => {
              const isActive = item.id === activeSection;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigateSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="chamfer-sm flex items-center justify-between px-4 py-3.5 text-left transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--surface-elevated)' : 'var(--surface)',
                    border: `1px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`,
                  }}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className="font-mono text-xs tabular-nums"
                      style={{ color: 'var(--accent)' }}
                    >
                      {item.code}
                    </span>
                    <span
                      className="font-display text-xs uppercase tracking-[0.18em]"
                      style={{ color: 'var(--text)' }}
                    >
                      {item.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAdmin();
            }}
            className="chamfer-sm flex items-center justify-center gap-2 px-4 py-3 font-mono text-xs uppercase tracking-[0.18em]"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border-strong)',
              color: 'var(--text)',
            }}
          >
            <Lock className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            <span>Admin CMS</span>
          </button>
        </div>
      )}
    </>
  );
};
