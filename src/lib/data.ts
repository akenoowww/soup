import type {
  Company,
  KnownStatus,
  LinkKind,
  Project,
  ProjectFeature,
  ProjectHighlight,
  SafeLink,
  SiteData,
  StatusMeta,
} from './types';

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

const KNOWN_LINK_KINDS = new Set<LinkKind>([
  'site',
  'docs',
  'github',
  'download',
  'paper',
  'video',
  'community',
  'social',
]);

const KNOWN_STATUSES: Record<KnownStatus, Omit<StatusMeta, 'raw'>> = {
  released: {
    kind: 'released',
    label: 'Released',
    readiness: 'Ready today',
    badgeText: 'Released · Ready today',
    description: 'Stable and ready to use today',
    usableToday: true,
    order: 0,
  },
  beta: {
    kind: 'beta',
    label: 'Beta',
    readiness: 'Usable now',
    badgeText: 'Beta · Usable now',
    description: 'Usable today as early access or pilot',
    usableToday: true,
    order: 1,
  },
  in_development: {
    kind: 'in_development',
    label: 'In development',
    readiness: 'Not yet available',
    badgeText: 'In development · Not yet available',
    description: 'Being built — not available yet',
    usableToday: false,
    order: 2,
  },
  archived: {
    kind: 'archived',
    label: 'Archived',
    readiness: 'Discontinued',
    badgeText: 'Archived',
    description: 'No longer actively maintained',
    usableToday: false,
    order: 3,
  },
};

export function cleanText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

export function splitParagraphs(value: unknown): string[] {
  const text = cleanText(value);
  if (!text) return [];
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function getStatusMeta(rawValue: unknown): StatusMeta {
  const raw = cleanText(rawValue);
  if (Object.hasOwn(KNOWN_STATUSES, raw)) {
    const known = KNOWN_STATUSES[raw as KnownStatus];
    return { raw, ...known };
  }
  return {
    raw,
    kind: 'custom',
    label: raw,
    readiness: '',
    badgeText: raw,
    description: 'Custom availability status',
    usableToday: false,
    order: 4,
  };
}

export function normalizeSafeUrl(rawValue: unknown): string | null {
  const raw = cleanText(rawValue);
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function resolveSafeImageSrc(rawValue: unknown): string | null {
  const raw = cleanText(rawValue);
  if (!raw) return null;
  try {
    const parsed = new URL(raw, document.baseURI);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const isLocalHost =
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '::1' ||
      window.location.hostname === '[::1]';
    // Never trigger outbound requests outside 127.0.0.1 during offline/local checks.
    if (isLocalHost && parsed.origin !== window.location.origin) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

function normalizeLink(item: unknown): SafeLink | null {
  if (!item || typeof item !== 'object') return null;
  const record = item as Record<string, unknown>;
  const rawUrl = cleanText(record.url);
  const label = cleanText(record.label) || rawUrl;
  if (!label) return null;

  const rawKind = cleanText(record.kind).toLowerCase();
  const kind: LinkKind = KNOWN_LINK_KINDS.has(rawKind as LinkKind)
    ? (rawKind as LinkKind)
    : 'other';

  const href = normalizeSafeUrl(rawUrl);
  return {
    kind,
    rawKind,
    label,
    href,
    isSafe: href !== null,
  };
}

function normalizeLinks(rawLinks: unknown): SafeLink[] {
  if (!Array.isArray(rawLinks)) return [];
  return rawLinks.map(normalizeLink).filter((item): item is SafeLink => item !== null);
}

function normalizeHighlights(rawHighlights: unknown): ProjectHighlight[] {
  if (!Array.isArray(rawHighlights)) return [];
  const items: ProjectHighlight[] = [];
  for (const entry of rawHighlights) {
    if (!entry || typeof entry !== 'object') continue;
    const record = entry as Record<string, unknown>;
    const value = cleanText(record.value);
    const label = cleanText(record.label);
    if (!value && !label) continue;
    items.push({ value, label });
  }
  return items;
}

function normalizeFeatures(rawFeatures: unknown): ProjectFeature[] {
  if (!Array.isArray(rawFeatures)) return [];
  const items: ProjectFeature[] = [];
  for (const entry of rawFeatures) {
    if (!entry || typeof entry !== 'object') continue;
    const record = entry as Record<string, unknown>;
    const title = cleanText(record.title);
    const text = cleanText(record.text);
    const paragraphs = splitParagraphs(text);
    if (!title && paragraphs.length === 0) continue;
    items.push({ title, text, paragraphs });
  }
  return items;
}

function normalizeEmail(raw: unknown): { text: string; mailto: string | null } | null {
  const text = cleanText(raw);
  if (!text) return null;
  const isValidEmail = /^[^\s@?#<>]+@[^\s@?#<>]+\.[^\s@?#<>]+$/u.test(text);
  const mailto = isValidEmail ? normalizeSafeUrl(`mailto:${text}`) : null;
  return { text, mailto };
}

function normalizeTags(rawTags: unknown): string[] {
  if (!Array.isArray(rawTags)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const tag of rawTags) {
    const cleaned = cleanText(tag);
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    result.push(cleaned);
  }
  return result;
}

export function normalizeSearchToken(value: string): string {
  return value.normalize('NFC').toLocaleLowerCase();
}

export function parseSiteData(raw: unknown): SiteData {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid site.json payload');
  }
  const root = raw as Record<string, unknown>;
  const rawCompany = root.company;
  if (!rawCompany || typeof rawCompany !== 'object') {
    throw new Error('Missing company object in site.json');
  }
  const companyRecord = rawCompany as Record<string, unknown>;
  const companyName = cleanText(companyRecord.name);
  if (!companyName) {
    throw new Error('Missing company.name in site.json');
  }

  const rawContact =
    companyRecord.contact && typeof companyRecord.contact === 'object'
      ? (companyRecord.contact as Record<string, unknown>)
      : null;

  const company: Company = {
    name: companyName,
    tagline: cleanText(companyRecord.tagline),
    about: cleanText(companyRecord.about),
    aboutParagraphs: splitParagraphs(companyRecord.about),
    email: normalizeEmail(rawContact?.email),
    links: normalizeLinks(companyRecord.links),
  };

  if (!Array.isArray(root.projects)) {
    throw new Error('Missing projects array in site.json');
  }

  const projects: Project[] = [];
  const seenIds = new Set<string>();

  for (const entry of root.projects) {
    if (!entry || typeof entry !== 'object') continue;
    const record = entry as Record<string, unknown>;
    const id = cleanText(record.id);
    const name = cleanText(record.name);
    const status = cleanText(record.status);
    if (!id || !name || !status || seenIds.has(id)) continue;
    seenIds.add(id);

    const statusMeta = getStatusMeta(status);
    const tagline = cleanText(record.tagline);
    const summary = cleanText(record.summary);
    const description = cleanText(record.description);
    const audience = cleanText(record.audience);
    const statusNote = cleanText(record.status_note);
    const category = cleanText(record.category);
    const tags = normalizeTags(record.tags);
    const license = cleanText(record.license);
    const install = cleanText(record.install);
    const links = normalizeLinks(record.links);
    const highlights = normalizeHighlights(record.highlights);
    const features = normalizeFeatures(record.features);
    const image = cleanText(record.image);
    const imageSrc = resolveSafeImageSrc(image);
    const parent = cleanText(record.parent);
    const featured = typeof record.featured === 'boolean' ? record.featured : null;
    const updated = cleanText(record.updated);

    const searchIndex = normalizeSearchToken(
      [
        name,
        id,
        tagline,
        summary,
        description,
        audience,
        status,
        statusMeta.label,
        statusMeta.readiness,
        statusNote,
        category,
        license,
        ...tags,
      ]
        .filter(Boolean)
        .join(' '),
    );

    projects.push({
      id,
      name,
      tagline,
      summary,
      description,
      descriptionParagraphs: splitParagraphs(description),
      audience,
      status,
      statusMeta,
      statusNote,
      category,
      tags,
      license,
      install,
      links,
      highlights,
      features,
      image,
      imageSrc,
      parent,
      featured,
      updated,
      searchIndex,
    });
  }

  // Sort: featured first, then availability order (released -> beta -> in_development -> archived -> custom), then name.
  projects.sort((a, b) => {
    const featuredDiff = Number(b.featured === true) - Number(a.featured === true);
    if (featuredDiff !== 0) return featuredDiff;
    const orderDiff = a.statusMeta.order - b.statusMeta.order;
    if (orderDiff !== 0) return orderDiff;
    return a.name.localeCompare(b.name);
  });

  const projectsById = new Map<string, Project>();
  for (const project of projects) {
    projectsById.set(project.id, project);
  }

  const childrenById = new Map<string, Project[]>();
  for (const project of projects) {
    if (project.parent && project.parent !== project.id && projectsById.has(project.parent)) {
      const list = childrenById.get(project.parent) ?? [];
      list.push(project);
      childrenById.set(project.parent, list);
    }
  }

  // Group by status in readiness order for the first-screen availability overview & filter bar.
  const statusMap = new Map<string, { status: string; meta: StatusMeta; projects: Project[] }>();
  for (const project of projects) {
    const existing = statusMap.get(project.status);
    if (existing) {
      existing.projects.push(project);
    } else {
      statusMap.set(project.status, {
        status: project.status,
        meta: project.statusMeta,
        projects: [project],
      });
    }
  }
  const statusGroups = Array.from(statusMap.values()).sort((a, b) => {
    const diff = a.meta.order - b.meta.order;
    return diff !== 0 ? diff : a.meta.label.localeCompare(b.meta.label);
  });

  const categories = Array.from(
    new Set(projects.map((p) => p.category).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b));

  const tags = Array.from(
    new Set(projects.flatMap((p) => p.tags)),
  ).sort((a, b) => a.localeCompare(b));

  return {
    company,
    projects,
    projectsById,
    childrenById,
    statusGroups,
    categories,
    tags,
  };
}

export async function loadSiteData(): Promise<SiteData> {
  if (window.__SITE_DATA_PROMISE__) {
    const preloaded = await window.__SITE_DATA_PROMISE__;
    window.__SITE_DATA_PROMISE__ = undefined;
    if (preloaded.ok) {
      return parseSiteData(preloaded.data);
    }
    throw preloaded.error instanceof Error
      ? preloaded.error
      : new Error('Could not load ./site.json');
  }
  const response = await fetch('./site.json', { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const json: unknown = await response.json();
  return parseSiteData(json);
}

export function projectHref(id: string): string {
  return `#/projects/${encodeURIComponent(id)}`;
}

export function firstGrapheme(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '•';
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const first = segmenter.segment(trimmed)[Symbol.iterator]().next().value;
    if (first?.segment) return first.segment.toLocaleUpperCase();
  }
  return Array.from(trimmed)[0]?.toLocaleUpperCase() ?? '•';
}
