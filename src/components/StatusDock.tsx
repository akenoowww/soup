import { ArrowUp, Search } from 'lucide-preact';
import type { Route, SiteData } from '../lib/types';

interface StatusDockProps {
  site: SiteData;
  route: Route;
  activeSection: 'overview' | 'projects' | 'about';
  hasAboutSection: boolean;
  onNavigate: (hash: string) => void;
  onFocusSearch: () => void;
}

/**
 * Desktop bottom telemetry strip directly inspired by trysoup.dev's iconic status bar.
 * Displays live data-driven readiness counts, numbered section jumps, and quick search.
 */
export function StatusDock({
  site,
  route,
  activeSection,
  hasAboutSection,
  onNavigate,
  onFocusSearch,
}: StatusDockProps) {
  const readyCount = site.projects.filter((p) => p.statusMeta.usableToday).length;
  const activeTab = route.view === 'project' ? 'projects' : activeSection;

  const handleClick = (event: MouseEvent, hash: string) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(hash);
  };

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <aside class="status-dock" aria-label="Quick directory bar">
      <div class="status-dock-inner">
        <div class="status-dock-left">
          <span class="status-led" aria-hidden="true" />
          <strong class="status-dock-brand" dir="auto">
            {site.company.name}
          </strong>
          <span class="status-dock-sep" aria-hidden="true">|</span>
          <span class="status-dock-metric">
            {readyCount} of {site.projects.length} usable today
          </span>
        </div>

        <nav class="status-dock-nav" aria-label="Quick section jump">
          <a
            href="#/"
            class="dock-link"
            data-active={activeTab === 'overview' ? 'true' : undefined}
            onClick={(e) => handleClick(e, '#/')}
          >
            <span class="dock-num" aria-hidden="true">1</span> overview
          </a>
          <a
            href="#/projects"
            class="dock-link"
            data-active={activeTab === 'projects' ? 'true' : undefined}
            onClick={(e) => handleClick(e, '#/projects')}
          >
            <span class="dock-num" aria-hidden="true">2</span> projects
          </a>
          {hasAboutSection && (
            <a
              href="#/about"
              class="dock-link"
              data-active={activeTab === 'about' ? 'true' : undefined}
              onClick={(e) => handleClick(e, '#/about')}
            >
              <span class="dock-num" aria-hidden="true">3</span> about
            </a>
          )}
        </nav>

        <div class="status-dock-right">
          {site.projects.length > 1 && (
            <button
              type="button"
              class="dock-action"
              onClick={onFocusSearch}
            >
              <Search size={12} aria-hidden="true" />
              <span>search</span>
              <kbd class="dock-kbd">/</kbd>
            </button>
          )}
          <button
            type="button"
            class="dock-action"
            onClick={scrollTop}
            aria-label="Scroll to top"
          >
            <ArrowUp size={12} aria-hidden="true" />
            <span>top</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
