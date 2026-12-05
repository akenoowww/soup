import { useState } from 'preact/hooks';
import { ArrowRight, Check, Copy, CornerDownRight, Star } from 'lucide-preact';
import { projectHref } from '../lib/data';
import type { Project } from '../lib/types';
import { SafeProjectImage } from './SafeProjectImage';
import { StatusBadge } from './StatusBadge';

interface ProjectCardProps {
  project: Project;
  parentProject: Project | null;
  childProjects: Project[];
  index: number;
  onNavigate: (hash: string) => void;
}

export function ProjectCard({
  project,
  parentProject,
  childProjects,
  index,
  onNavigate,
}: ProjectCardProps) {
  const [copied, setCopied] = useState(false);
  const href = projectHref(project.id);
  const showTagline = Boolean(project.tagline && project.tagline !== project.summary);
  const isFlagship = project.featured === true;
  const visibleHighlights = project.highlights.slice(0, 3);

  const handleOpen = (event: MouseEvent, targetHref = href) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(targetHref);
  };

  const handleQuickCopy = async (event: MouseEvent) => {
    event.stopPropagation();
    if (!project.install) return;
    try {
      await navigator.clipboard.writeText(project.install);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback handled on full detail view.
    }
  };

  return (
    <article
      class={isFlagship ? 'project-card project-card-flagship' : 'project-card'}
      data-status={project.statusMeta.kind}
      data-anim="card"
    >
      {isFlagship && <div class="card-halftone-wash" aria-hidden="true" />}

      <div class="card-body">
        <div class="card-meta-row">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span class="card-index-num" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <StatusBadge meta={project.statusMeta} />
          </div>

          <div class="card-meta-right">
            {isFlagship && (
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
          </div>
        </div>

        <div class="card-title-row">
          <SafeProjectImage src={project.imageSrc} alt="" className="card-thumb" />

          <div>
            <h3 class="card-title">
              <a href={href} class="card-title-link" onClick={(e) => handleOpen(e)}>
                <span class="card-title-text" dir="auto">
                  {project.name}
                </span>
                <ArrowRight size={17} strokeWidth={2.1} aria-hidden="true" />
              </a>
            </h3>

            {project.statusNote && (
              <p class="card-status-note" dir="auto">
                {project.statusNote}
              </p>
            )}
          </div>
        </div>

        {showTagline && (
          <p class="card-tagline" dir="auto">
            {project.tagline}
          </p>
        )}

        {project.summary && (
          <p class="card-summary" dir="auto">
            {project.summary}
          </p>
        )}

        {visibleHighlights.length > 0 && (
          <ul class="card-metrics" aria-label={`Key numbers for ${project.name}`}>
            {visibleHighlights.map((item, idx) => (
              <li key={idx} class="card-metric-cell">
                {item.value && (
                  <strong class="card-metric-val" dir="auto">
                    {item.value}
                  </strong>
                )}
                {item.label && (
                  <span class="card-metric-lbl" dir="auto">
                    {item.label}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        {project.install && (
          <div class="card-install-bar">
            <span class="card-install-prompt" aria-hidden="true">$</span>
            <code class="card-install-code" dir="ltr">
              {project.install}
            </code>
            <button
              type="button"
              class="card-install-copy"
              aria-label={`Copy install command for ${project.name}`}
              onClick={handleQuickCopy}
            >
              {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
            </button>
          </div>
        )}

        {project.audience && (
          <div class="card-audience">
            <span class="card-audience-label">Who it’s for</span>
            <p dir="auto">{project.audience}</p>
          </div>
        )}
      </div>

      <div class="card-footer">
        <div class="card-facts">
          {parentProject && (
            <a
              href={projectHref(parentProject.id)}
              class="card-fact-chip card-fact-link"
              dir="auto"
              onClick={(e) => handleOpen(e, projectHref(parentProject.id))}
            >
              <CornerDownRight size={11} aria-hidden="true" />
              <span>Part of {parentProject.name}</span>
            </a>
          )}
          {childProjects.slice(0, 2).map((child) => (
            <a
              key={child.id}
              href={projectHref(child.id)}
              class="card-fact-chip card-fact-link"
              dir="auto"
              onClick={(e) => handleOpen(e, projectHref(child.id))}
            >
              <span>Includes: {child.name}</span>
            </a>
          ))}
          {project.license && (
            <span class="card-fact-chip" dir="auto">
              {project.license}
            </span>
          )}
        </div>

        <a
          href={href}
          class="card-cta"
          aria-label={`Read details for ${project.name}`}
          onClick={(e) => handleOpen(e)}
        >
          <span>Read details</span>
          <ArrowRight size={14} strokeWidth={2.1} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
