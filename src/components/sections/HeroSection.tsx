import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDownRight, Github, Linkedin, Mail, User } from 'lucide-react';
import type { PortfolioHero, PortfolioProfile, SocialLinks } from '../../types/portfolio';
import { MagneticButton } from '../animations/MagneticButton';

interface HeroSectionProps {
  profile: PortfolioProfile;
  hero: PortfolioHero;
  socialLinks: SocialLinks;
  onNavigateSection: (sectionId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  profile,
  hero,
  socialLinks,
  onNavigateSection,
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const [imgError, setImgError] = useState(false);

  // A new portrait URL (CMS edit or draft preview) deserves a fresh load attempt
  useEffect(() => {
    setImgError(false);
  }, [profile.portraitUrl]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.reticle-ring-slow', {
        rotation: 360,
        duration: 46,
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%',
      });

      gsap.to('.reticle-ring-reverse', {
        rotation: -360,
        duration: 32,
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%',
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleParallaxMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.innerWidth < 1024 || !reticleRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    reticleRef.current.style.transform = `translate3d(${nx * 14}px, ${ny * 14}px, 0)`;
  };

  const handleParallaxLeave = () => {
    if (reticleRef.current) {
      reticleRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  return (
    <section
      id="home"
      ref={containerRef}
      onMouseMove={handleParallaxMove}
      onMouseLeave={handleParallaxLeave}
      className="relative min-h-svh flex items-center pt-24 pb-20 lg:pt-28 lg:pb-24 px-5 sm:px-8 lg:pl-36 lg:pr-16"
    >
      <div className="mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left Column: Identity & Command Actions */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="hero-stagger mb-5 flex flex-wrap items-center gap-3 font-mono text-[0.6875rem] uppercase tracking-[0.24em]">
            <span style={{ color: 'var(--accent)' }}>{hero.kicker}</span>
            <span style={{ color: 'var(--border-strong)' }}>/</span>
            <span style={{ color: 'var(--text-muted)' }}>{hero.statusLabel}</span>
            <span style={{ color: 'var(--border-strong)' }}>·</span>
            <span style={{ color: 'var(--text-subtle)' }}>{profile.portfolioYear}</span>
          </div>

          <h1 className="hero-stagger font-display uppercase tracking-[0.09em] leading-[1.06] text-balance">
            <span
              className="block text-3xl sm:text-5xl xl:text-[3.375rem]"
              style={{ color: 'var(--text-muted)' }}
            >
              {hero.headlineFirst}
            </span>
            <span
              className="block text-4xl sm:text-6xl xl:text-[4.25rem] mt-1"
              style={{ color: 'var(--text)' }}
            >
              {hero.headlineLast}
            </span>
          </h1>

          <div className="hero-stagger mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs sm:text-sm uppercase tracking-[0.2em]">
            {hero.roles.map((role, idx) => (
              <React.Fragment key={`${role}-${idx}`}>
                {idx > 0 && <span style={{ color: 'var(--accent)' }}>/</span>}
                <span style={{ color: idx === 0 ? 'var(--accent)' : 'var(--text)' }}>
                  {role}
                </span>
              </React.Fragment>
            ))}
          </div>

          <p
            className="hero-stagger mt-4 font-mono text-xs uppercase tracking-[0.16em]"
            style={{ color: 'var(--text-muted)' }}
          >
            {profile.currentRole} — {profile.location}
          </p>

          <p
            className="hero-stagger mt-6 max-w-xl text-base sm:text-[1.0625rem] leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            {hero.summary}
          </p>

          {/* Primary & External CTA Controls */}
          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton
              variant="primary"
              onClick={() => onNavigateSection('projects')}
            >
              <span>EXPLORE PROJECTS</span>
              <ArrowDownRight className="h-3.5 w-3.5" />
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              onClick={() => onNavigateSection('contact')}
            >
              <Mail className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              <span>CONTACT ME</span>
            </MagneticButton>

            {socialLinks.github && (
              <MagneticButton
                variant="ghost"
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                ariaLabel={`${profile.name} GitHub profile`}
              >
                <Github className="h-3.5 w-3.5" />
                <span>GITHUB</span>
              </MagneticButton>
            )}

            {socialLinks.linkedin && (
              <MagneticButton
                variant="ghost"
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                ariaLabel={`${profile.name} LinkedIn profile`}
              >
                <Linkedin className="h-3.5 w-3.5" />
                <span>LINKEDIN</span>
              </MagneticButton>
            )}
          </div>

          {/* Motto line */}
          <div
            className="hero-stagger mt-10 pt-5 border-t w-full max-w-xl flex items-center justify-between gap-4 font-mono text-[0.6875rem] tracking-[0.12em]"
            style={{ borderColor: 'var(--border)', color: 'var(--text-subtle)' }}
          >
            <span>&ldquo;{profile.tagline}&rdquo;</span>
          </div>
        </div>

        {/* Right Column: Circular HUD Targeting Reticle with Portrait */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div
            ref={reticleRef}
            className="hero-stagger relative flex items-center justify-center w-[280px] h-[280px] sm:w-[340px] sm:h-[340px] xl:w-[390px] xl:h-[390px] transition-transform duration-300 ease-out"
          >
            {/* Outer HUD Circular Targeting Rings */}
            <svg
              viewBox="0 0 400 400"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {/* Outer hairline circle */}
              <circle
                cx="200"
                cy="200"
                r="192"
                fill="none"
                stroke="var(--border)"
                strokeWidth="1"
              />
              {/* Rotating segmented orbital arc */}
              <g className="reticle-ring-slow">
                <circle
                  cx="200"
                  cy="200"
                  r="176"
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="1"
                  strokeDasharray="48 18 10 18"
                />
                <circle cx="200" cy="24" r="3" fill="var(--accent)" />
                <circle cx="200" cy="376" r="2.5" fill="var(--border-strong)" />
              </g>
              {/* Counter-rotating inner precision ring */}
              <g className="reticle-ring-reverse">
                <circle
                  cx="200"
                  cy="200"
                  r="156"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1"
                  strokeDasharray="8 14"
                  opacity="0.7"
                />
              </g>
              {/* Cardinal crosshair ticks */}
              <line x1="200" y1="2" x2="200" y2="20" stroke="var(--accent)" strokeWidth="1.2" />
              <line x1="200" y1="380" x2="200" y2="398" stroke="var(--accent)" strokeWidth="1.2" />
              <line x1="2" y1="200" x2="20" y2="200" stroke="var(--accent)" strokeWidth="1.2" />
              <line x1="380" y1="200" x2="398" y2="200" stroke="var(--accent)" strokeWidth="1.2" />
            </svg>

            {/* Portrait Core */}
            <div
              className="relative h-[68%] w-[68%] rounded-full overflow-hidden flex items-center justify-center"
              style={{
                backgroundColor: 'var(--surface)',
                border: '1.5px solid var(--accent)',
                boxShadow: '0 0 40px color-mix(in srgb, var(--accent) 16%, transparent)',
              }}
            >
              {!imgError && profile.portraitUrl ? (
                <img
                  src={profile.portraitUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-center contrast-[1.04]"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 text-center p-4">
                  <User className="h-12 w-12" style={{ color: 'var(--accent)' }} />
                  <span
                    className="font-display text-xs uppercase tracking-[0.18em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {profile.monogram}
                  </span>
                </div>
              )}
            </div>

            {/* Technical Reticle Corner Label */}
            <div
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 chamfer-sm px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.22em] whitespace-nowrap"
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border-strong)',
                color: 'var(--accent)',
              }}
            >
              {profile.monogram} · DHAKA, BD
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
