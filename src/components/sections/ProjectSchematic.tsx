import React, { useState } from 'react';
import type { ProjectItem } from '../../types/portfolio';

interface ProjectSchematicProps {
  project: ProjectItem;
}

export const ProjectSchematic: React.FC<ProjectSchematicProps> = ({ project }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.imageUrl && !imgFailed) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src={project.imageUrl}
          alt={`${project.title} preview`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, color-mix(in srgb, var(--bg) 72%, transparent), transparent 45%)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full flex flex-col justify-between p-6 overflow-hidden"
      style={{ backgroundColor: 'var(--bg)' }}
    >
      {/* Top schematic bar */}
      <div className="flex items-center justify-between font-mono text-[0.625rem] uppercase tracking-[0.22em]">
        <span style={{ color: 'var(--accent)' }}>SCHEMATIC // {project.schematicKey || project.id}</span>
        <span style={{ color: 'var(--text-subtle)' }}>NO SCREENSHOT ATTACHED</span>
      </div>

      {/* Bespoke geometric SVG diagram per project */}
      <div className="my-auto flex items-center justify-center py-4">
        <svg
          viewBox="0 0 420 220"
          className="w-full max-w-[380px] h-auto"
          aria-hidden="true"
        >
          {/* Reference coordinate grid */}
          <line x1="20" y1="110" x2="400" y2="110" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 4" />
          <line x1="210" y1="15" x2="210" y2="205" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 4" />
          <rect x="20" y="15" width="380" height="190" fill="none" stroke="var(--border)" strokeWidth="1" />

          {project.schematicKey === 'pathway' && (
            <g>
              <circle cx="210" cy="110" r="64" fill="none" stroke="var(--border-strong)" strokeWidth="1" />
              <circle cx="210" cy="110" r="40" fill="none" stroke="var(--accent)" strokeWidth="1.2" strokeDasharray="6 4" />
              <path
                d="M45 110 L115 110 L140 74 L168 142 L195 92 L222 126 L248 80 L275 110 L375 110"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.6"
              />
              <circle cx="140" cy="74" r="3.5" fill="var(--accent)" />
              <circle cx="248" cy="80" r="3.5" fill="var(--accent)" />
            </g>
          )}

          {project.schematicKey === 'ghurigo' && (
            <g>
              <ellipse cx="210" cy="110" rx="125" ry="58" fill="none" stroke="var(--border-strong)" strokeWidth="1" />
              <path
                d="M95 140 Q160 55 210 105 T335 78"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <circle cx="95" cy="140" r="5" fill="var(--accent)" />
              <circle cx="210" cy="105" r="6" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
              <circle cx="335" cy="78" r="5" fill="var(--accent)" />
              <polygon points="210,36 220,52 200,52" fill="none" stroke="var(--border-strong)" strokeWidth="1" />
            </g>
          )}

          {project.schematicKey === 'bashabari' && (
            <g>
              <polygon
                points="115,155 115,82 175,48 235,82 235,155"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.4"
              />
              <rect x="260" y="65" width="56" height="92" fill="none" stroke="var(--border-strong)" strokeWidth="1.3" />
              <line x1="274" y1="84" x2="302" y2="84" stroke="var(--accent)" strokeWidth="1.2" />
              <line x1="274" y1="100" x2="296" y2="100" stroke="var(--border-strong)" strokeWidth="1" />
              <line x1="175" y1="115" x2="260" y2="115" stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 4" />
            </g>
          )}

          {project.schematicKey === 'nub-hostel' && (
            <g>
              {[0, 1, 2, 3].map((col) =>
                [0, 1, 2].map((row) => (
                  <rect
                    key={`${col}-${row}`}
                    x={110 + col * 52}
                    y={52 + row * 40}
                    width="38"
                    height="26"
                    fill="none"
                    stroke={col === 1 && row === 1 ? 'var(--accent)' : 'var(--border-strong)'}
                    strokeWidth={col === 1 && row === 1 ? '1.5' : '1'}
                  />
                ))
              )}
            </g>
          )}

          {project.schematicKey === 'careerlink' && (
            <g>
              <circle cx="110" cy="110" r="24" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" />
              <circle cx="210" cy="65" r="22" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
              <circle cx="210" cy="155" r="22" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" />
              <circle cx="310" cy="110" r="24" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
              <line x1="132" y1="98" x2="190" y2="73" stroke="var(--accent)" strokeWidth="1.2" />
              <line x1="132" y1="122" x2="190" y2="147" stroke="var(--border-strong)" strokeWidth="1" />
              <line x1="230" y1="73" x2="288" y2="98" stroke="var(--accent)" strokeWidth="1.2" />
              <line x1="230" y1="147" x2="288" y2="122" stroke="var(--border-strong)" strokeWidth="1" />
            </g>
          )}

          {(project.schematicKey === 'banking' ||
            !['pathway', 'ghurigo', 'bashabari', 'nub-hostel', 'careerlink'].includes(
              project.schematicKey
            )) && (
            <g>
              <rect x="76" y="46" width="268" height="128" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" />
              <line x1="76" y1="72" x2="344" y2="72" stroke="var(--border)" strokeWidth="1" />
              <line x1="96" y1="98" x2="230" y2="98" stroke="var(--accent)" strokeWidth="1.4" />
              <line x1="96" y1="120" x2="290" y2="120" stroke="var(--border-strong)" strokeWidth="1" />
              <line x1="96" y1="142" x2="260" y2="142" stroke="var(--border-strong)" strokeWidth="1" />
              <circle cx="318" cy="59" r="3" fill="var(--accent)" />
            </g>
          )}
        </svg>
      </div>

      {/* Bottom schematic caption */}
      <div className="flex items-center justify-between font-mono text-[0.625rem] uppercase tracking-[0.2em]">
        <span style={{ color: 'var(--text-muted)' }}>{project.subtitle}</span>
        <span style={{ color: 'var(--accent)' }}>{project.role}</span>
      </div>
    </div>
  );
};
