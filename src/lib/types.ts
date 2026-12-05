export type KnownStatus = 'released' | 'beta' | 'in_development' | 'archived';

export type LinkKind =
  | 'site'
  | 'docs'
  | 'github'
  | 'download'
  | 'paper'
  | 'video'
  | 'community'
  | 'social'
  | 'other';

export interface SafeLink {
  kind: LinkKind;
  rawKind: string;
  label: string;
  href: string | null;
  isSafe: boolean;
}

export interface ProjectHighlight {
  value: string;
  label: string;
}

export interface ProjectFeature {
  title: string;
  text: string;
  paragraphs: string[];
}

export interface StatusMeta {
  raw: string;
  kind: KnownStatus | 'custom';
  label: string;
  readiness: string;
  badgeText: string;
  description: string;
  usableToday: boolean;
  order: number;
}

export interface Company {
  name: string;
  tagline: string;
  about: string;
  aboutParagraphs: string[];
  email: {
    text: string;
    mailto: string | null;
  } | null;
  links: SafeLink[];
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  summary: string;
  description: string;
  descriptionParagraphs: string[];
  audience: string;
  status: string;
  statusMeta: StatusMeta;
  statusNote: string;
  category: string;
  tags: string[];
  license: string;
  install: string;
  links: SafeLink[];
  highlights: ProjectHighlight[];
  features: ProjectFeature[];
  image: string;
  imageSrc: string | null;
  parent: string;
  featured: boolean | null;
  updated: string;
  searchIndex: string;
}

export interface SiteData {
  company: Company;
  projects: Project[];
  projectsById: Map<string, Project>;
  childrenById: Map<string, Project[]>;
  statusGroups: Array<{
    status: string;
    meta: StatusMeta;
    projects: Project[];
  }>;
  categories: string[];
  tags: string[];
}

export type Route =
  | { view: 'home'; section: 'projects' | 'about' | null }
  | { view: 'project'; projectId: string }
  | { view: 'not-found' };

declare global {
  interface Window {
    __SITE_DATA_PROMISE__?: Promise<{ ok: true; data: unknown } | { ok: false; error: unknown }>;
  }
}
