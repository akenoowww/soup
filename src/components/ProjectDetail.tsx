import { useState } from 'preact/hooks';
import { ArrowLeft, ArrowRight, ArrowUpRight, Star } from 'lucide-preact';
import { projectHref } from '../lib/data';
import type { Project, SiteData } from '../lib/types';
import { InstallBlock } from './InstallBlock';
import { LinkIcon, linkKindLabel } from './LinkIcon';
import { SafeProjectImage } from './SafeProjectImage';
import { StatusBadge } from './StatusBadge';

interface ProjectDetailProps {
  project: Project;
  site: SiteData;
  onNavigate: (hash: string) => void;
  onSelectTag: (tag: string) => void;
}

export function ProjectDetail({
  project,
  site,
  onNavigate,
  onSelectTag,
}: ProjectDetailProps) {
  const [hasVisibleImage, setHasVisibleImage] = useState(false);

  const parentProject =
    project.parent && project.parent !== project.id
      ? (site.projectsById.get(project.parent) ?? null)
      : null;
  const unlistedParent = project.parent && !parentProject ? project.parent : '';
  const children = site.childrenById.get(project.id) ?? [];
  const primaryLink = project.links.find((item) => item.isSafe && item.href) ?? null;

  const hasMainColumn =
    Boolean(project.install) ||
    project.descriptionParagraphs.length > 0 ||
    project.features.length > 0;

  const hasRelated = Boolean(parentProject || unlistedParent || children.length > 0);

  const handleInternalClick = (event: MouseEvent, hash: string) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(hash);
  };

  return (
    <article class="detail-page">
      <div class="container-frame">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a
            href="#/projects"
            class="breadcrumb-back"
            onClick={(e) => handleInternalClick(e, '#/projects')}
          >
            <ArrowLeft size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>All projects</span>
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page" dir="auto">
            {project.name}
          </span>
        </nav>

        <div class="blueprint-frame detail-hero">
          <div class={hasVisibleImage ? 'detail-hero-grid has-media' : 'detail-hero-grid'}>
            <div>
              <div class="detail-badges">
                <StatusBadge meta={project.statusMeta} />

                {project.featured === true && (
                  <span class="featured-tag">
                    <Star size={11} strokeWidth={2.2} aria-hidden="true" />
                    <span>Featured</span>
                  </span>
                )}

                {project.category && (
                  <span class="category-tag" dir="auto">
                    {project.category}
                  </span>
                )}

                {parentProject && (
                  <a
                    href={projectHref(parentProject.id)}
                    class="card-fact-chip"
                    style={{ textDecoration: 'none', color: 'var(--ink)' }}
                    dir="auto"
                    onClick={(e) => handleInternalClick(e, projectHref(parentProject.id))}
                  >
                    Part of {parentProject.name}
                  </a>
                )}
              </div>

              <h1 id="page-heading" tabIndex={-1} class="detail-title" dir="auto">
                {project.name}
              </h1>

              {project.statusNote && (
                <p class="detail-status-note" dir="auto">
                  {project.statusNote}
                </p>
              )}

              {project.tagline && (
                <p class="detail-tagline" dir="auto">
                  {project.tagline}
                </p>
              )}

              {project.summary && (
                <p class="detail-summary" dir="auto">
                  {project.summary}
                </p>
              )}

              {primaryLink?.href && (
                <div class="detail-hero-actions">
                  <a
                    href={primaryLink.href}
                    class="key-ember"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LinkIcon kind={primaryLink.kind} size={15} />
                    <span dir="auto">{primaryLink.label}</span>
                    <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <SafeProjectImage
              src={project.imageSrc}
              alt={`${project.name} visual`}
              className="detail-media-box"
              onVisibilityChange={setHasVisibleImage}
            />
          </div>
        </div>

        {project.highlights.length > 0 && (
          <section aria-label="Key numbers">
            <ul class="highlights-grid" style={{ padding: 0, listStyle: 'none' }}>
              {project.highlights.map((item, idx) => (
                <li key={idx} class="highlight-cell">
                  {item.value && (
                    <strong class="highlight-value" dir="auto">
                      {item.value}
                    </strong>
                  )}
                  {item.label && (
                    <span class="highlight-label" dir="auto">
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div class="detail-columns">
          {hasMainColumn && (
            <div class="detail-main">
              {project.install && (
                <InstallBlock command={project.install} projectName={project.name} />
              )}

              {project.descriptionParagraphs.length > 0 && (
                <section class="detail-block">
                  <h2 class="detail-block-title">
                    <span class="ember-bullet" aria-hidden="true" />
                    <span>Overview</span>
                  </h2>
                  <div class="detail-prose">
                    {project.descriptionParagraphs.map((paragraph, index) => (
                      <p key={index} dir="auto">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {project.features.length > 0 && (
                <section class="detail-block">
                  <h2 class="detail-block-title">
                    <span class="ember-bullet" aria-hidden="true" />
                    <span>Key capabilities</span>
                  </h2>
                  <ul class="features-grid">
                    {project.features.map((feat, idx) => (
                      <li key={idx} class="feature-item">
                        <span class="feature-index" aria-hidden="true">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {feat.title && (
                          <h3 class="feature-title" dir="auto">
                            {feat.title}
                          </h3>
                        )}
                        {feat.paragraphs.map((line, pIdx) => (
                          <p key={pIdx} class="feature-text" dir="auto">
                            {line}
                          </p>
                        ))}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          <aside class="detail-side" aria-label="Project metadata and links">
            {project.audience && (
              <section class="detail-block" style={{ borderInlineStart: '3px solid var(--accent)' }}>
                <h2 class="detail-block-title">
                  <span class="ember-bullet" aria-hidden="true" />
                  <span>Who it’s for</span>
                </h2>
                <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--ink)' }} dir="auto">
                  {project.audience}
                </p>
              </section>
            )}

            {project.links.length > 0 && (
              <section class="detail-block">
                <h2 class="detail-block-title">
                  <span class="ember-bullet" aria-hidden="true" />
                  <span>Links &amp; resources</span>
                </h2>
                <ul class="resource-stack">
                  {project.links.map((item, idx) => (
                    <li key={idx}>
                      {item.href ? (
                        <a
                          href={item.href}
                          class="resource-row"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span class="resource-row-main" dir="auto">
                            <LinkIcon kind={item.kind} size={15} />
                            <span>{item.label}</span>
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                            <span class="kind-pill">{linkKindLabel(item.kind)}</span>
                            <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                          </span>
                        </a>
                      ) : (
                        <span class="resource-row resource-row-inert" dir="auto">
                          <span class="resource-row-main">
                            <LinkIcon kind={item.kind} size={15} />
                            <span>{item.label}</span>
                          </span>
                          <span class="kind-pill">Text only</span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {hasRelated && (
              <section class="detail-block">
                <h2 class="detail-block-title">
                  <span class="ember-bullet" aria-hidden="true" />
                  <span>Related projects</span>
                </h2>

                {(parentProject || unlistedParent) && (
                  <div class="related-group">
                    <h3 class="related-subheading">Part of</h3>
                    {parentProject ? (
                      <a
                        href={projectHref(parentProject.id)}
                        class="related-card"
                        onClick={(e) => handleInternalClick(e, projectHref(parentProject.id))}
                      >
                        <span class="related-card-name" dir="auto">
                          <span>{parentProject.name}</span>
                          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                        </span>
                        <div>
                          <StatusBadge meta={parentProject.statusMeta} compact />
                        </div>
                      </a>
                    ) : (
                      <p style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.875rem', color: 'var(--ink-muted)' }} dir="auto">
                        {unlistedParent}
                      </p>
                    )}
                  </div>
                )}

                {children.length > 0 && (
                  <div class="related-group">
                    <h3 class="related-subheading">
                      Includes ({children.length})
                    </h3>
                    <ul class="related-list">
                      {children.map((child) => (
                        <li key={child.id}>
                          <a
                            href={projectHref(child.id)}
                            class="related-card"
                            onClick={(e) => handleInternalClick(e, projectHref(child.id))}
                          >
                            <span class="related-card-name" dir="auto">
                              <span>{child.name}</span>
                              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                            </span>
                            <div>
                              <StatusBadge meta={child.statusMeta} compact />
                            </div>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            <section class="detail-block">
              <h2 class="detail-block-title">
                <span class="ember-bullet" aria-hidden="true" />
                <span>Project details</span>
              </h2>
              <dl class="specs-list">
                <div class="spec-row">
                  <dt class="spec-label">Availability</dt>
                  <dd class="spec-value">
                    <StatusBadge meta={project.statusMeta} compact />
                  </dd>
                </div>

                {project.category && (
                  <div class="spec-row">
                    <dt class="spec-label">Category</dt>
                    <dd class="spec-value" dir="auto">
                      {project.category}
                    </dd>
                  </div>
                )}

                {project.license && (
                  <div class="spec-row">
                    <dt class="spec-label">License</dt>
                    <dd class="spec-value" dir="auto">
                      {project.license}
                    </dd>
                  </div>
                )}

                {project.updated && (
                  <div class="spec-row">
                    <dt class="spec-label">Updated</dt>
                    <dd class="spec-value" style={{ fontFamily: 'var(--font-mono)' }}>
                      <time dateTime={project.updated}>{project.updated}</time>
                    </dd>
                  </div>
                )}

                {project.featured !== null && (
                  <div class="spec-row">
                    <dt class="spec-label">Listing</dt>
                    <dd class="spec-value">{project.featured ? 'Featured' : 'Standard'}</dd>
                  </div>
                )}

                <div class="spec-row">
                  <dt class="spec-label">Identifier</dt>
                  <dd class="spec-value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.825rem' }}>
                    <code dir="ltr">{project.id}</code>
                  </dd>
                </div>

                {project.tags.length > 0 && (
                  <div class="spec-row">
                    <dt class="spec-label">Tags</dt>
                    <dd class="spec-value">
                      <ul class="tag-list">
                        {project.tags.map((tag) => (
                          <li key={tag}>
                            <button
                              type="button"
                              class="tag-chip"
                              style={{ cursor: 'pointer' }}
                              dir="auto"
                              aria-label={`${tag}, filter projects by this tag`}
                              onClick={() => onSelectTag(tag)}
                            >
                              {tag}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </aside>
        </div>
      </div>
    </article>
  );
}
