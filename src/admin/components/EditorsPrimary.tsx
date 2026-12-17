import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { PortfolioData, SkillCategory } from '../../types/portfolio';
import { ImageUploader } from './ImageUploader';

const INPUT_CLASS =
  'w-full px-3.5 py-2 text-sm bg-[#101214] border border-white/15 text-white outline-none focus:border-[#E0983F]';
const LABEL_CLASS =
  'block mb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400';

interface EditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export const OverviewPanel: React.FC<{
  data: PortfolioData;
  hasUnpublishedChanges: boolean;
  storageMode: 'github' | 'local';
  branch: string;
}> = ({ data, hasUnpublishedChanges, storageMode, branch }) => {
  const totalSkills = data.skills.reduce((sum, c) => sum + c.skills.length, 0);

  const cards = [
    { label: 'PROJECTS', value: String(data.projects.length) },
    { label: 'SKILLS', value: String(totalSkills) },
    { label: 'EXPERIENCE ROLES', value: String(data.experience.length) },
    { label: 'EDUCATION ENTRIES', value: String(data.education.length) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-lg uppercase tracking-[0.14em] text-white">
          Portfolio System Overview
        </h2>
        <p className="mt-1 text-xs text-neutral-400">
          Database-free repository content management. Edit sections on the draft branch,
          preview live components, then publish to main.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="p-4 bg-[#181B1F] border border-white/10"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
              {card.label}
            </div>
            <div className="mt-2 font-display text-3xl text-[#E0983F] tabular-nums">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-[#181B1F] border border-white/10 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
            PUBLISHING STATUS
          </div>
          <div className="font-mono text-sm text-white">
            {hasUnpublishedChanges
              ? 'UNPUBLISHED DRAFT CHANGES PENDING'
              : 'DRAFT IN SYNC WITH PUBLISHED MAIN'}
          </div>
          <div className="text-xs text-neutral-400">
            Last published: {data.meta?.publishedAt ? new Date(data.meta.publishedAt).toLocaleString() : 'Initial'}
          </div>
        </div>

        <div className="p-5 bg-[#181B1F] border border-white/10 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
            STORAGE BACKEND
          </div>
          <div className="font-mono text-sm text-[#E0983F]">
            {storageMode === 'github'
              ? `GITHUB REPOSITORY (${branch})`
              : 'LOCAL REPOSITORY MODE'}
          </div>
          <div className="text-xs text-neutral-400">
            {storageMode === 'github'
              ? 'Commits persist directly to your GitHub branches and trigger Vercel builds.'
              : 'Changes persist to local JSON & public/uploads. Set GITHUB_TOKEN in production.'}
          </div>
        </div>
      </div>
    </div>
  );
};

export const HeroProfileEditor: React.FC<EditorProps> = ({ data, onChange }) => {
  const updateProfile = (patch: Partial<PortfolioData['profile']>) =>
    onChange({ ...data, profile: { ...data.profile, ...patch } });

  const updateHero = (patch: Partial<PortfolioData['hero']>) =>
    onChange({ ...data, hero: { ...data.hero, ...patch } });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-lg uppercase tracking-[0.14em] text-white">
        Hero &amp; Identity Profile
      </h2>

      <ImageUploader
        label="HERO PORTRAIT (public/uploads/profile/)"
        folder="profile"
        value={data.profile.portraitUrl}
        onChange={(url) => updateProfile({ portraitUrl: url })}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>FULL NAME</label>
          <input
            className={INPUT_CLASS}
            value={data.profile.name}
            onChange={(e) => updateProfile({ name: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>MONOGRAM</label>
          <input
            className={INPUT_CLASS}
            maxLength={4}
            value={data.profile.monogram}
            onChange={(e) => updateProfile({ monogram: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>PROFESSIONAL TITLE</label>
          <input
            className={INPUT_CLASS}
            value={data.profile.title}
            onChange={(e) => updateProfile({ title: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>CURRENT ROLE</label>
          <input
            className={INPUT_CLASS}
            value={data.profile.currentRole}
            onChange={(e) => updateProfile({ currentRole: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>LOCATION</label>
          <input
            className={INPUT_CLASS}
            value={data.profile.location}
            onChange={(e) => updateProfile({ location: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>PORTFOLIO YEAR</label>
          <input
            className={INPUT_CLASS}
            value={data.profile.portfolioYear}
            onChange={(e) => updateProfile({ portfolioYear: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>TAGLINE QUOTE</label>
        <input
          className={INPUT_CLASS}
          value={data.profile.tagline}
          onChange={(e) => updateProfile({ tagline: e.target.value })}
        />
      </div>

      <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>HERO FIRST LINE</label>
          <input
            className={INPUT_CLASS}
            value={data.hero.headlineFirst}
            onChange={(e) => updateHero({ headlineFirst: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>HERO SECOND LINE</label>
          <input
            className={INPUT_CLASS}
            value={data.hero.headlineLast}
            onChange={(e) => updateHero({ headlineLast: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>KICKER LABEL</label>
          <input
            className={INPUT_CLASS}
            value={data.hero.kicker}
            onChange={(e) => updateHero({ kicker: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>ROLES (COMMA SEPARATED)</label>
          <input
            className={INPUT_CLASS}
            value={data.hero.roles.join(', ')}
            onChange={(e) =>
              updateHero({
                roles: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>HERO INTRODUCTION SUMMARY</label>
        <textarea
          rows={3}
          className={INPUT_CLASS}
          value={data.hero.summary}
          onChange={(e) => updateHero({ summary: e.target.value })}
        />
      </div>
    </div>
  );
};

export const AboutStatsEditor: React.FC<EditorProps> = ({ data, onChange }) => {
  const updateParagraph = (idx: number, val: string) => {
    const next = [...data.about.paragraphs];
    next[idx] = val;
    onChange({ ...data, about: { ...data.about, paragraphs: next } });
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-lg uppercase tracking-[0.14em] text-white">
        About Dossier &amp; Metrics
      </h2>

      <div>
        <label className={LABEL_CLASS}>SECTION HEADING</label>
        <input
          className={INPUT_CLASS}
          value={data.about.heading}
          onChange={(e) =>
            onChange({ ...data, about: { ...data.about, heading: e.target.value } })
          }
        />
      </div>

      <div className="space-y-4">
        {data.about.paragraphs.map((para, idx) => (
          <div key={idx}>
            <div className="flex items-center justify-between mb-1">
              <label className={LABEL_CLASS}>PARAGRAPH {idx + 1}</label>
              {data.about.paragraphs.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      about: {
                        ...data.about,
                        paragraphs: data.about.paragraphs.filter((_, i) => i !== idx),
                      },
                    })
                  }
                  className="text-xs text-red-300 hover:text-red-200"
                >
                  Remove
                </button>
              )}
            </div>
            <textarea
              rows={3}
              className={INPUT_CLASS}
              value={para}
              onChange={(e) => updateParagraph(idx, e.target.value)}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChange({
              ...data,
              about: { ...data.about, paragraphs: [...data.about.paragraphs, ''] },
            })
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs bg-white/10 text-white hover:bg-white/15"
        >
          <Plus className="h-3.5 w-3.5 text-[#E0983F]" />
          <span>Add Paragraph</span>
        </button>
      </div>

      <div className="pt-4 border-t border-white/10">
        <div className={LABEL_CLASS}>KEY METRICS</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
          {data.statistics.map((stat, idx) => (
            <div key={stat.id} className="p-4 bg-[#181B1F] border border-white/10 space-y-2.5">
              <div>
                <label className={LABEL_CLASS}>VALUE</label>
                <input
                  type="number"
                  className={INPUT_CLASS}
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...data.statistics];
                    next[idx] = { ...stat, value: Number(e.target.value) || 0 };
                    onChange({ ...data, statistics: next });
                  }}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>SUFFIX</label>
                <input
                  className={INPUT_CLASS}
                  value={stat.suffix}
                  onChange={(e) => {
                    const next = [...data.statistics];
                    next[idx] = { ...stat, suffix: e.target.value };
                    onChange({ ...data, statistics: next });
                  }}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>LABEL</label>
                <input
                  className={INPUT_CLASS}
                  value={stat.label}
                  onChange={(e) => {
                    const next = [...data.statistics];
                    next[idx] = { ...stat, label: e.target.value };
                    onChange({ ...data, statistics: next });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SkillsEditor: React.FC<EditorProps> = ({ data, onChange }) => {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [skillInputs, setSkillInputs] = useState<Record<string, string>>({});

  const moveCategory = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.skills.length) return;
    const next = [...data.skills];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange({
      ...data,
      skills: next.map((c, i) => ({ ...c, code: String(i + 1).padStart(2, '0') })),
    });
  };

  const addCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const nextCat: SkillCategory = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      code: String(data.skills.length + 1).padStart(2, '0'),
      skills: [],
    };
    onChange({ ...data, skills: [...data.skills, nextCat] });
    setNewCategoryName('');
  };

  const addSkill = (catId: string) => {
    const val = (skillInputs[catId] || '').trim();
    if (!val) return;
    onChange({
      ...data,
      skills: data.skills.map((cat) =>
        cat.id === catId ? { ...cat, skills: [...cat.skills, val] } : cat
      ),
    });
    setSkillInputs((prev) => ({ ...prev, [catId]: '' }));
  };

  const moveSkill = (catId: string, skillIdx: number, dir: -1 | 1) => {
    onChange({
      ...data,
      skills: data.skills.map((cat) => {
        if (cat.id !== catId) return cat;
        const target = skillIdx + dir;
        if (target < 0 || target >= cat.skills.length) return cat;
        const nextSkills = [...cat.skills];
        [nextSkills[skillIdx], nextSkills[target]] = [
          nextSkills[target],
          nextSkills[skillIdx],
        ];
        return { ...cat, skills: nextSkills };
      }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-lg uppercase tracking-[0.14em] text-white">
          Skills &amp; Categories
        </h2>
        <div className="flex items-center gap-2">
          <input
            className="px-3 py-1.5 text-sm bg-[#101214] border border-white/15 text-white outline-none focus:border-[#E0983F]"
            placeholder="New category name"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
          />
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs bg-[#E0983F] text-[#14100C] font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {data.skills.map((cat, idx) => (
          <div key={cat.id} className="p-5 bg-[#181B1F] border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                <span className="font-mono text-xs text-[#E0983F]">{cat.code}</span>
                <input
                  className={INPUT_CLASS}
                  value={cat.name}
                  onChange={(e) => {
                    const next = [...data.skills];
                    next[idx] = { ...cat, name: e.target.value };
                    onChange({ ...data, skills: next });
                  }}
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveCategory(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move category up"
                  className="p-1.5 border border-white/10 text-neutral-300 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveCategory(idx, 1)}
                  disabled={idx === data.skills.length - 1}
                  aria-label="Move category down"
                  className="p-1.5 border border-white/10 text-neutral-300 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      skills: data.skills.filter((c) => c.id !== cat.id),
                    })
                  }
                  aria-label="Delete category"
                  className="p-1.5 border border-red-500/30 text-red-300 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {cat.skills.map((skill, sIdx) => (
                <div key={`${cat.id}-${sIdx}`} className="flex items-center gap-2">
                  <input
                    className={INPUT_CLASS}
                    value={skill}
                    onChange={(e) => {
                      const nextSkills = [...cat.skills];
                      nextSkills[sIdx] = e.target.value;
                      onChange({
                        ...data,
                        skills: data.skills.map((c) =>
                          c.id === cat.id ? { ...c, skills: nextSkills } : c
                        ),
                      });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => moveSkill(cat.id, sIdx, -1)}
                    disabled={sIdx === 0}
                    className="p-2 border border-white/10 text-neutral-400 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSkill(cat.id, sIdx, 1)}
                    disabled={sIdx === cat.skills.length - 1}
                    className="p-2 border border-white/10 text-neutral-400 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        skills: data.skills.map((c) =>
                          c.id === cat.id
                            ? { ...c, skills: c.skills.filter((_, i) => i !== sIdx) }
                            : c
                        ),
                      })
                    }
                    className="p-2 border border-red-500/30 text-red-300"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                className={INPUT_CLASS}
                placeholder={`Add skill to ${cat.name}`}
                value={skillInputs[cat.id] || ''}
                onChange={(e) =>
                  setSkillInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill(cat.id);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => addSkill(cat.id)}
                className="px-3 py-2 font-mono text-xs bg-white/10 text-white hover:bg-white/15 shrink-0"
              >
                + Skill
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
