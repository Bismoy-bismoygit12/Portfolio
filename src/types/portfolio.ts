export type ThemeId = 'night' | 'dune' | 'basalt';

export interface PortfolioProfile {
  name: string;
  monogram: string;
  title: string;
  currentRole: string;
  tagline: string;
  portraitUrl: string;
  location: string;
  portfolioYear: string;
}

export interface PortfolioHero {
  kicker: string;
  statusLabel: string;
  headlineFirst: string;
  headlineLast: string;
  roles: string[];
  summary: string;
}

export interface CoreExpertiseItem {
  id: string;
  title: string;
  description: string;
  iconKey: 'web' | 'mobile' | 'enterprise' | 'algorithm';
}

export interface SpokenLanguage {
  id: string;
  name: string;
  proficiency: string;
}

export interface PortfolioReference {
  name: string;
  role: string;
  email: string;
}

export interface PortfolioAbout {
  heading: string;
  paragraphs: string[];
  coreExpertise: CoreExpertiseItem[];
  languages: SpokenLanguage[];
  reference: PortfolioReference | null;
}

export interface PortfolioStatistic {
  id: string;
  value: number;
  suffix: string;
  label: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  code: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  role: string;
  description: string;
  features: string[];
  techStack: string[];
  contribution: string;
  imageUrl: string;
  schematicKey: string;
  githubUrl: string;
  liveUrl: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  type: string;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  highlightValue: string;
  highlightLabel: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  location: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  youtube: string;
  instagram: string;
}

export interface PortfolioMeta {
  updatedAt: string;
  publishedAt: string;
  version: number;
}

export interface PortfolioData {
  profile: PortfolioProfile;
  hero: PortfolioHero;
  about: PortfolioAbout;
  statistics: PortfolioStatistic[];
  skills: SkillCategory[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  certifications: CertificationItem[];
  contact: ContactInfo;
  socialLinks: SocialLinks;
  meta: PortfolioMeta;
}
