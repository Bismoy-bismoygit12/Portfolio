import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { AchievementItem, CertificationItem } from '../../types/portfolio';
import { SectionHeader } from '../animations/SectionHeader';
import { HudPanel } from '../hud/HudPanel';

interface AchievementsSectionProps {
  achievements: AchievementItem[];
  certifications: CertificationItem[];
}

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({
  achievements,
  certifications,
}) => {
  // Hidden completely when no verified entries exist
  if (achievements.length === 0 && certifications.length === 0) {
    return null;
  }

  return (
    <section
      id="credentials"
      className="relative py-24 md:py-28 px-5 sm:px-8 lg:pl-36 lg:pr-16 border-t"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeader
          index="06B"
          kicker="VERIFIED CREDENTIALS"
          title="Achievements & Certifications"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {achievements.length > 0 && (
            <div className="space-y-4">
              <div
                className="font-mono text-[0.6875rem] uppercase tracking-[0.22em]"
                style={{ color: 'var(--accent)' }}
              >
                ACHIEVEMENTS
              </div>
              {achievements.map((item) => (
                <HudPanel key={item.id} chamferSize="sm">
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[0.625rem] uppercase tracking-[0.2em]">
                      <span style={{ color: 'var(--text-muted)' }}>{item.issuer}</span>
                      <span style={{ color: 'var(--accent)' }}>{item.date}</span>
                    </div>
                    <h3
                      className="mt-1.5 font-display text-sm uppercase tracking-[0.1em]"
                      style={{ color: 'var(--text)' }}
                    >
                      {item.title}
                    </h3>
                    {item.description && (
                      <p
                        className="mt-2 text-xs sm:text-sm leading-relaxed"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>
                </HudPanel>
              ))}
            </div>
          )}

          {certifications.length > 0 && (
            <div className="space-y-4">
              <div
                className="font-mono text-[0.6875rem] uppercase tracking-[0.22em]"
                style={{ color: 'var(--accent)' }}
              >
                CERTIFICATIONS
              </div>
              {certifications.map((cert) => (
                <HudPanel key={cert.id} chamferSize="sm">
                  <div className="p-5 flex items-start justify-between gap-4">
                    <div>
                      <div className="font-mono text-[0.625rem] uppercase tracking-[0.2em]" style={{ color: 'var(--text-muted)' }}>
                        {cert.issuer} · {cert.date}
                      </div>
                      <h3
                        className="mt-1.5 font-display text-sm uppercase tracking-[0.1em]"
                        style={{ color: 'var(--text)' }}
                      >
                        {cert.title}
                      </h3>
                    </div>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[0.6875rem] uppercase tracking-[0.16em] shrink-0 hover:underline"
                        style={{ color: 'var(--accent)' }}
                      >
                        <span>VERIFY</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </HudPanel>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
