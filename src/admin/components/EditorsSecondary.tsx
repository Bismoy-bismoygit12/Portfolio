import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type {
  AchievementItem,
  CertificationItem,
  ExperienceItem,
  PortfolioData,
  ProjectItem,
} from '../../types/portfolio';
import { ImageUploader } from './ImageUploader';

const INPUT_CLASS =
  'w-full px-3.5 py-2 text-sm bg-[#101214] border border-white/15 text-white outline-none focus:border-[#E0983F]';
const LABEL_CLASS =
  'block mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400';

interface EditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export const ProjectsEditor: React.FC<EditorProps> = ({ data, onChange }) => {
  const addProject = () => {
    const nextProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: 'New Project',
      subtitle: 'Web Application',
      role: 'Team Member',
      description: '',
      features: ['Core capability'],
      techStack: ['React.js', 'TypeScript'],
      contribution: '',
      imageUrl: '',
      schematicKey: 'banking',
      githubUrl: '',
      liveUrl: '',
    };
    onChange({ ...data, projects: [...data.projects, nextProj] });
  };

  const updateProject = (idx: number, patch: Partial<ProjectItem>) => {
    const next = [...data.projects];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...data, projects: next });
  };

  const moveProject = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.projects.length) return;
    const next = [...data.projects];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange({ ...data, projects: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg uppercase tracking-[0.14em] text-white">
          Projects Manager
        </h2>
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs bg-[#E0983F] text-[#14100C] font-semibold"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="space-y-5">
        {data.projects.map((proj, idx) => (
          <div key={proj.id} className="p-5 bg-[#181B1F] border border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
              <span className="font-mono text-xs text-[#E0983F]">
                PROJECT 0{idx + 1} — {proj.title}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveProject(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 border border-white/10 text-neutral-300 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveProject(idx, 1)}
                  disabled={idx === data.projects.length - 1}
                  className="p-1.5 border border-white/10 text-neutral-300 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      projects: data.projects.filter((p) => p.id !== proj.id),
                    })
                  }
                  className="p-1.5 border border-red-500/30 text-red-300 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <ImageUploader
              label="PROJECT SCREENSHOT (public/uploads/projects/)"
              folder="projects"
              value={proj.imageUrl}
              onChange={(url) => updateProject(idx, { imageUrl: url })}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={LABEL_CLASS}>TITLE</label>
                <input
                  className={INPUT_CLASS}
                  value={proj.title}
                  onChange={(e) => updateProject(idx, { title: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>SUBTITLE / CATEGORY</label>
                <input
                  className={INPUT_CLASS}
                  value={proj.subtitle}
                  onChange={(e) => updateProject(idx, { subtitle: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>TEAM ROLE</label>
                <input
                  className={INPUT_CLASS}
                  value={proj.role}
                  onChange={(e) => updateProject(idx, { role: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>DESCRIPTION</label>
              <textarea
                rows={2}
                className={INPUT_CLASS}
                value={proj.description}
                onChange={(e) => updateProject(idx, { description: e.target.value })}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>PERSONAL CONTRIBUTION</label>
              <textarea
                rows={2}
                className={INPUT_CLASS}
                value={proj.contribution}
                onChange={(e) => updateProject(idx, { contribution: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={LABEL_CLASS}>KEY FEATURES (ONE PER LINE)</label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={proj.features.join('\n')}
                  onChange={(e) =>
                    updateProject(idx, {
                      features: e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>TECH STACK (COMMA SEPARATED)</label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={proj.techStack.join(', ')}
                  onChange={(e) =>
                    updateProject(idx, {
                      techStack: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={LABEL_CLASS}>GITHUB REPOSITORY URL (OPTIONAL)</label>
                <input
                  type="url"
                  className={INPUT_CLASS}
                  placeholder="Leave blank to hide VIEW GITHUB button"
                  value={proj.githubUrl}
                  onChange={(e) => updateProject(idx, { githubUrl: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>LIVE DEMO URL (OPTIONAL)</label>
                <input
                  type="url"
                  className={INPUT_CLASS}
                  placeholder="Leave blank to hide LIVE DEMO button"
                  value={proj.liveUrl}
                  onChange={(e) => updateProject(idx, { liveUrl: e.target.value })}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ExperienceEditor: React.FC<EditorProps> = ({ data, onChange }) => {
  const addRole = () => {
    const nextRole: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: 'Software Engineer',
      organization: 'Organization',
      period: '2026',
      type: 'Full-Time Role',
      highlights: ['Key engineering contribution'],
    };
    onChange({ ...data, experience: [...data.experience, nextRole] });
  };

  const updateRole = (idx: number, patch: Partial<ExperienceItem>) => {
    const next = [...data.experience];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...data, experience: next });
  };

  const moveRole = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.experience.length) return;
    const next = [...data.experience];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange({ ...data, experience: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg uppercase tracking-[0.14em] text-white">
          Experience &amp; Leadership
        </h2>
        <button
          type="button"
          onClick={addRole}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs bg-[#E0983F] text-[#14100C] font-semibold"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Experience</span>
        </button>
      </div>

      <div className="space-y-4">
        {data.experience.map((item, idx) => (
          <div key={item.id} className="p-5 bg-[#181B1F] border border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
              <span className="font-mono text-xs text-[#E0983F]">
                WAYPOINT 0{idx + 1} — {item.organization}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveRole(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 border border-white/10 text-neutral-300 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveRole(idx, 1)}
                  disabled={idx === data.experience.length - 1}
                  className="p-1.5 border border-white/10 text-neutral-300 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      experience: data.experience.filter((r) => r.id !== item.id),
                    })
                  }
                  className="p-1.5 border border-red-500/30 text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={LABEL_CLASS}>ROLE TITLE</label>
                <input
                  className={INPUT_CLASS}
                  value={item.role}
                  onChange={(e) => updateRole(idx, { role: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>ORGANIZATION</label>
                <input
                  className={INPUT_CLASS}
                  value={item.organization}
                  onChange={(e) => updateRole(idx, { organization: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>DATES / PERIOD</label>
                <input
                  className={INPUT_CLASS}
                  value={item.period}
                  onChange={(e) => updateRole(idx, { period: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>ENGAGEMENT TYPE</label>
                <input
                  className={INPUT_CLASS}
                  value={item.type}
                  onChange={(e) => updateRole(idx, { type: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>HIGHLIGHTS (ONE PER LINE)</label>
              <textarea
                rows={3}
                className={INPUT_CLASS}
                value={item.highlights.join('\n')}
                onChange={(e) =>
                  updateRole(idx, {
                    highlights: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const EducationCredentialsEditor: React.FC<EditorProps> = ({ data, onChange }) => {
  const addAchievement = () => {
    const nextItem: AchievementItem = {
      id: `ach-${Date.now()}`,
      title: 'Achievement Title',
      issuer: 'Organization',
      date: '2026',
      description: '',
    };
    onChange({ ...data, achievements: [...data.achievements, nextItem] });
  };

  const addCertification = () => {
    const nextCert: CertificationItem = {
      id: `cert-${Date.now()}`,
      title: 'Certification Name',
      issuer: 'Issuing Authority',
      date: '2026',
      credentialUrl: '',
    };
    onChange({ ...data, certifications: [...data.certifications, nextCert] });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="font-display text-lg uppercase tracking-[0.14em] text-white">
          Education Records
        </h2>
        {data.education.map((edu, idx) => (
          <div key={edu.id} className="p-5 bg-[#181B1F] border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>DEGREE / CERTIFICATE</label>
              <input
                className={INPUT_CLASS}
                value={edu.degree}
                onChange={(e) => {
                  const next = [...data.education];
                  next[idx] = { ...edu, degree: e.target.value };
                  onChange({ ...data, education: next });
                }}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>INSTITUTION</label>
              <input
                className={INPUT_CLASS}
                value={edu.institution}
                onChange={(e) => {
                  const next = [...data.education];
                  next[idx] = { ...edu, institution: e.target.value };
                  onChange({ ...data, education: next });
                }}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>PERIOD</label>
              <input
                className={INPUT_CLASS}
                value={edu.period}
                onChange={(e) => {
                  const next = [...data.education];
                  next[idx] = { ...edu, period: e.target.value };
                  onChange({ ...data, education: next });
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>HIGHLIGHT VALUE</label>
                <input
                  className={INPUT_CLASS}
                  value={edu.highlightValue}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx] = { ...edu, highlightValue: e.target.value };
                    onChange({ ...data, education: next });
                  }}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>HIGHLIGHT LABEL</label>
                <input
                  className={INPUT_CLASS}
                  value={edu.highlightLabel}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx] = { ...edu, highlightLabel: e.target.value };
                    onChange({ ...data, education: next });
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Achievements */}
      <div className="pt-6 border-t border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base uppercase tracking-[0.14em] text-white">
              Achievements
            </h3>
            <p className="text-xs text-neutral-400">
              Section remains hidden on public portfolio until entries are added.
            </p>
          </div>
          <button
            type="button"
            onClick={addAchievement}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs bg-white/10 text-white hover:bg-white/15"
          >
            <Plus className="h-3.5 w-3.5 text-[#E0983F]" />
            <span>Add Achievement</span>
          </button>
        </div>

        {data.achievements.map((ach, idx) => (
          <div key={ach.id} className="p-4 bg-[#181B1F] border border-white/10 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs text-[#E0983F]">ACHIEVEMENT 0{idx + 1}</span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    achievements: data.achievements.filter((a) => a.id !== ach.id),
                  })
                }
                className="text-xs text-red-300"
              >
                Delete
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                className={INPUT_CLASS}
                placeholder="Title"
                value={ach.title}
                onChange={(e) => {
                  const next = [...data.achievements];
                  next[idx] = { ...ach, title: e.target.value };
                  onChange({ ...data, achievements: next });
                }}
              />
              <input
                className={INPUT_CLASS}
                placeholder="Issuer"
                value={ach.issuer}
                onChange={(e) => {
                  const next = [...data.achievements];
                  next[idx] = { ...ach, issuer: e.target.value };
                  onChange({ ...data, achievements: next });
                }}
              />
              <input
                className={INPUT_CLASS}
                placeholder="Date"
                value={ach.date}
                onChange={(e) => {
                  const next = [...data.achievements];
                  next[idx] = { ...ach, date: e.target.value };
                  onChange({ ...data, achievements: next });
                }}
              />
            </div>
            <input
              className={INPUT_CLASS}
              placeholder="Description"
              value={ach.description}
              onChange={(e) => {
                const next = [...data.achievements];
                next[idx] = { ...ach, description: e.target.value };
                onChange({ ...data, achievements: next });
              }}
            />
          </div>
        ))}
      </div>

      {/* Certifications */}
      <div className="pt-6 border-t border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base uppercase tracking-[0.14em] text-white">
              Certifications
            </h3>
            <p className="text-xs text-neutral-400">
              Automatically displayed on public portfolio when entries exist.
            </p>
          </div>
          <button
            type="button"
            onClick={addCertification}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs bg-white/10 text-white hover:bg-white/15"
          >
            <Plus className="h-3.5 w-3.5 text-[#E0983F]" />
            <span>Add Certification</span>
          </button>
        </div>

        {data.certifications.map((cert, idx) => (
          <div key={cert.id} className="p-4 bg-[#181B1F] border border-white/10 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs text-[#E0983F]">CERTIFICATION 0{idx + 1}</span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    certifications: data.certifications.filter((c) => c.id !== cert.id),
                  })
                }
                className="text-xs text-red-300"
              >
                Delete
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                className={INPUT_CLASS}
                placeholder="Certification title"
                value={cert.title}
                onChange={(e) => {
                  const next = [...data.certifications];
                  next[idx] = { ...cert, title: e.target.value };
                  onChange({ ...data, certifications: next });
                }}
              />
              <input
                className={INPUT_CLASS}
                placeholder="Issuer"
                value={cert.issuer}
                onChange={(e) => {
                  const next = [...data.certifications];
                  next[idx] = { ...cert, issuer: e.target.value };
                  onChange({ ...data, certifications: next });
                }}
              />
              <input
                className={INPUT_CLASS}
                placeholder="Issue Date"
                value={cert.date}
                onChange={(e) => {
                  const next = [...data.certifications];
                  next[idx] = { ...cert, date: e.target.value };
                  onChange({ ...data, certifications: next });
                }}
              />
              <input
                type="url"
                className={INPUT_CLASS}
                placeholder="Verification URL (optional)"
                value={cert.credentialUrl}
                onChange={(e) => {
                  const next = [...data.certifications];
                  next[idx] = { ...cert, credentialUrl: e.target.value };
                  onChange({ ...data, certifications: next });
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ContactSocialEditor: React.FC<EditorProps> = ({ data, onChange }) => {
  const updateContact = (patch: Partial<PortfolioData['contact']>) =>
    onChange({ ...data, contact: { ...data.contact, ...patch } });

  const updateSocial = (patch: Partial<PortfolioData['socialLinks']>) =>
    onChange({ ...data, socialLinks: { ...data.socialLinks, ...patch } });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-lg uppercase tracking-[0.14em] text-white">
        Contact &amp; Social Channels
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>PHONE NUMBER</label>
          <input
            className={INPUT_CLASS}
            value={data.contact.phone}
            onChange={(e) => updateContact({ phone: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>CONTACT EMAIL</label>
          <input
            type="email"
            className={INPUT_CLASS}
            value={data.contact.email}
            onChange={(e) => updateContact({ email: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>LOCATION</label>
        <input
          className={INPUT_CLASS}
          value={data.contact.location}
          onChange={(e) => updateContact({ location: e.target.value })}
        />
      </div>

      <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>GITHUB URL</label>
          <input
            type="url"
            className={INPUT_CLASS}
            value={data.socialLinks.github}
            onChange={(e) => updateSocial({ github: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>LINKEDIN URL</label>
          <input
            type="url"
            className={INPUT_CLASS}
            value={data.socialLinks.linkedin}
            onChange={(e) => updateSocial({ linkedin: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>YOUTUBE URL (HIDDEN WHEN EMPTY)</label>
          <input
            type="url"
            className={INPUT_CLASS}
            placeholder="https://youtube.com/@..."
            value={data.socialLinks.youtube}
            onChange={(e) => updateSocial({ youtube: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>INSTAGRAM URL (HIDDEN WHEN EMPTY)</label>
          <input
            type="url"
            className={INPUT_CLASS}
            placeholder="https://instagram.com/..."
            value={data.socialLinks.instagram}
            onChange={(e) => updateSocial({ instagram: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
};
