import { ArrowDown, ArrowRight, Command } from 'lucide-preact';
import type { SiteData } from '../lib/types';
import { IsometricWorkbench } from './IsometricWorkbench';

interface HeroProps {
  site: SiteData;
  hasAboutSection: boolean;
  onNavigate: (hash: string) => void;
  onSelectStatusFilter: (status: string) => void;
  onOpenPalette: () => void;
}

export function Hero({
  site,
  hasAboutSection,
  onNavigate,
  onSelectStatusFilter,
  onOpenPalette,
}: HeroProps) {
  const { company, projects } = site;
  const leadParagraph = company.aboutParagraphs[0] ?? '';
  const totalCount = projects.length;
  const usableCount = projects.filter((p) => p.statusMeta.usableToday).length;

  const handleLinkClick = (event: MouseEvent, hash: string) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(hash);
  };

  return (
    <section class="hero-section">
      {/* Subtle architectural perspective horizon floor inspired by trysoup.dev */}
      <svg
        class="hero-perspective-grid"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <g stroke="currentColor" stroke-width="1" fill="none">
          <line x1="0" y1="60" x2="1440" y2="60" opacity="0.22" />
          <line x1="0" y1="108" x2="1440" y2="108" opacity="0.28" />
          <line x1="0" y1="170" x2="1440" y2="170" opacity="0.34" />
          <line x1="0" y1="248" x2="1440" y2="248" opacity="0.42" />
          <line x1="0" y1="340" x2="1440" y2="340" opacity="0.48" />
          <line x1="720" y1="0" x2="720" y2="360" opacity="0.32" />
          <line x1="640" y1="0" x2="480" y2="360" opacity="0.3" />
          <line x1="800" y1="0" x2="960" y2="360" opacity="0.3" />
          <line x1="560" y1="0" x2="210" y2="360" opacity="0.25" />
          <line x1="880" y1="0" x2="1230" y2="360" opacity="0.25" />
          <line x1="480" y1="0" x2="-90" y2="360" opacity="0.18" />
          <line x1="960" y1="0" x2="1530" y2="360" opacity="0.18" />
          <line x1="400" y1="0" x2="-360" y2="360" opacity="0.12" />
          <line x1="1040" y1="0" x2="1800" y2="360" opacity="0.12" />
        </g>
      </svg>

      <div class="container-frame hero-inner">
        <div class="hero-copy-block" data-anim="hero">
          <div class="hero-eyebrow">
            <span class="ember-bullet" aria-hidden="true" />
            <strong class="hero-company-name" dir="auto">
              {company.name}
            </strong>
            <span class="hero-sep" aria-hidden="true">/</span>
            <span>
              {totalCount} {totalCount === 1 ? 'project' : 'projects'}
            </span>
            {usableCount > 0 && (
              <>
                <span class="hero-sep" aria-hidden="true">·</span>
                <span class="hero-usable-pill">
                  <span class="status-led-inline" aria-hidden="true" />
                  <span>{usableCount} usable today</span>
                </span>
              </>
            )}
          </div>

          <h1 id="page-heading" tabIndex={-1} class="hero-headline" dir="auto">
            {company.tagline || company.name}
          </h1>

          {leadParagraph && (
            <p class="hero-lead" dir="auto">
              {leadParagraph}
            </p>
          )}

          <div class="hero-actions">
            {totalCount > 0 && (
              <a
                href="#/projects"
                class="key-ember"
                onClick={(e) => handleLinkClick(e, '#/projects')}
              >
                <span>
                  {totalCount === 1 ? 'Explore project' : `Explore all ${totalCount} projects`}
                </span>
                <ArrowDown size={16} strokeWidth={2.2} aria-hidden="true" />
              </a>
            )}

            {totalCount > 1 && (
              <button type="button" class="key-surface" onClick={onOpenPalette}>
                <Command size={14} strokeWidth={2} aria-hidden="true" />
                <span>Quick jump</span>
                <kbd class="btn-kbd" aria-hidden="true">/</kbd>
              </button>
            )}

            {hasAboutSection && (
              <a
                href="#/about"
                class="key-surface"
                onClick={(e) => handleLinkClick(e, '#/about')}
              >
                <span>
                  About <bdi>{company.name}</bdi>
                </span>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {totalCount > 0 && (
          <div class="hero-workbench-slot" data-anim="hero">
            <IsometricWorkbench
              site={site}
              onNavigate={onNavigate}
              onSelectStatus={onSelectStatusFilter}
            />
          </div>
        )}
      </div>
    </section>
  );
}
