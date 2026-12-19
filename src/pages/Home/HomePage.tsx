import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import fallbackContent from '../../content/portfolio.json';
import type { PortfolioData } from '../../types/portfolio';
import { AtmosphereCanvas } from '../../components/hud/AtmosphereCanvas';
import { Preloader } from '../../components/hud/Preloader';
import { ReticleCursor } from '../../components/hud/ReticleCursor';
import { HudFrame, PORTFOLIO_SECTIONS } from '../../components/navigation/HudFrame';
import { HeroSection } from '../../components/sections/HeroSection';
import { AboutSection } from '../../components/sections/AboutSection';
import { SkillsSection } from '../../components/sections/SkillsSection';
import { ProjectsSection } from '../../components/sections/ProjectsSection';
import { ExperienceSection } from '../../components/sections/ExperienceSection';
import { EducationSection } from '../../components/sections/EducationSection';
import { AchievementsSection } from '../../components/sections/AchievementsSection';
import { ArcadeSection } from '../../components/sections/ArcadeSection';
import { ContactSection } from '../../components/sections/ContactSection';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  isPreviewDraft: boolean;
  onOpenAdmin: () => void;
  onExitPreview: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  isPreviewDraft,
  onOpenAdmin,
  onExitPreview,
}) => {
  const [content, setContent] = useState<PortfolioData>(
    fallbackContent as PortfolioData
  );
  const [activeSection, setActiveSection] = useState<string>('home');
  const lenisRef = useRef<Lenis | null>(null);

  // Load live or draft portfolio JSON from API (falling back cleanly to bundled JSON)
  useEffect(() => {
    let cancelled = false;
    const url = isPreviewDraft ? '/api/portfolio?preview=draft' : '/api/portfolio';
    fetch(url, { cache: 'no-store' })
      .then((res) => {
        // Draft preview needs a signed-in admin; send expired sessions back to the CMS login
        if (res.status === 401 && isPreviewDraft) {
          if (!cancelled) onExitPreview();
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (!cancelled && json?.ok && json.data) {
          setContent(json.data as PortfolioData);
        }
      })
      .catch(() => {
        // Fallback to bundled content JSON silently
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPreviewDraft]);

  // Lenis smooth scroll synchronized with GSAP ScrollTrigger (desktop/tablet when motion allowed)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Track active section in viewport
  useEffect(() => {
    const sections = PORTFOLIO_SECTIONS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestId = '';
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestId = entry.target.id;
          }
        }
        if (bestId) {
          setActiveSection(bestId);
        }
      },
      {
        rootMargin: '-22% 0px -45% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    for (const el of sections) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [content]);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    setActiveSection(sectionId);

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -40 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative min-h-svh">
      <Preloader monogram={content.profile.monogram} name={content.profile.name} />
      <AtmosphereCanvas />
      <ReticleCursor />

      <HudFrame
        monogram={content.profile.monogram}
        name={content.profile.name}
        activeSection={activeSection}
        onNavigateSection={scrollToSection}
        onOpenAdmin={onOpenAdmin}
        isPreviewDraft={isPreviewDraft}
        onExitPreview={onExitPreview}
      />

      <main className="relative z-10 pb-14 lg:pb-20">
        <HeroSection
          profile={content.profile}
          hero={content.hero}
          socialLinks={content.socialLinks}
          onNavigateSection={scrollToSection}
        />

        <AboutSection
          about={content.about}
          statistics={content.statistics}
        />

        <SkillsSection categories={content.skills} />

        <ProjectsSection projects={content.projects} />

        <ExperienceSection experience={content.experience} />

        <EducationSection education={content.education} />

        <AchievementsSection
          achievements={content.achievements}
          certifications={content.certifications}
        />

        <ArcadeSection />

        <ContactSection
          contact={content.contact}
          socialLinks={content.socialLinks}
        />
      </main>

      <footer
        className="relative z-10 border-t px-5 sm:px-8 lg:pl-36 lg:pr-16 py-6 lg:mb-10 hud-safe-bottom"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 font-mono text-[0.6875rem] uppercase tracking-[0.18em]">
          <span style={{ color: 'var(--text-muted)' }}>
            {content.profile.name} · {content.profile.portfolioYear}
          </span>
          <div className="flex flex-wrap items-center gap-x-6">
            <a
              href={`mailto:${content.contact.email}`}
              className="inline-flex min-h-10 items-center break-all hover:underline underline-offset-4"
              style={{ color: 'var(--accent)' }}
            >
              {content.contact.email}
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex min-h-10 items-center hover:underline underline-offset-4"
              style={{ color: 'var(--text-subtle)' }}
            >
              ADMIN
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
