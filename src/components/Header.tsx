import { ArrowUpRight, Moon, Search, Sun } from 'lucide-preact';
import type { ResolvedTheme } from '../lib/theme';
import type { Company, Route } from '../lib/types';
import { BrandMark } from './BrandMark';
import { LinkIcon } from './LinkIcon';

interface HeaderProps {
  company: Company;
  projectCount: number;
  hasAboutSection: boolean;
  route: Route;
  activeSection: 'overview' | 'projects' | 'about';
  theme: ResolvedTheme;
  onToggleTheme: () => void;
  onNavigate: (hash: string) => void;
  onOpenPalette: () => void;
}

export function Header({
  company,
  projectCount,
  hasAboutSection,
  route,
  activeSection,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenPalette,
}: HeaderProps) {
  const primaryCompanyLink =
    company.links.find((item) => item.kind === 'github' && item.isSafe) ??
    company.links.find((item) => item.isSafe) ??
    null;

  const activeTab = route.view === 'project' ? 'projects' : activeSection;

  const handleNavClick = (event: MouseEvent, hash: string) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(hash);
  };

  const themeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <header class="site-header">
      <div class="header-capsule">
        <a
          href="#/"
          class="brand-lockup"
          onClick={(e) => handleNavClick(e, '#/')}
        >
          <BrandMark size={22} />
          <span class="brand-name" dir="auto">
            {company.name}
          </span>
          <span class="sr-only"> — home</span>
        </a>

        <span class="capsule-sep" aria-hidden="true" />

        <nav class="nav-links" aria-label="Primary navigation">
          <a
            href="#/"
            class="nav-link"
            aria-current={activeTab === 'overview' ? 'page' : undefined}
            onClick={(e) => handleNavClick(e, '#/')}
          >
            Overview
          </a>
          <a
            href="#/projects"
            class="nav-link"
            aria-current={
              activeTab === 'projects'
                ? route.view === 'project'
                  ? 'true'
                  : 'location'
                : undefined
            }
            onClick={(e) => handleNavClick(e, '#/projects')}
          >
            <span>Projects</span>
            <span class="nav-count" aria-hidden="true">
              {projectCount}
            </span>
          </a>
          {hasAboutSection && (
            <a
              href="#/about"
              class="nav-link"
              aria-current={activeTab === 'about' ? 'location' : undefined}
              onClick={(e) => handleNavClick(e, '#/about')}
            >
              About
            </a>
          )}
        </nav>

        <span class="capsule-sep capsule-sep-end" aria-hidden="true" />

        <div class="header-actions">
          {projectCount > 1 && (
            <button
              type="button"
              class="capsule-icon-btn capsule-search-btn"
              aria-label="Quick search"
              title="Quick search (⌘K or /)"
              onClick={onOpenPalette}
            >
              <Search size={15} strokeWidth={2} aria-hidden="true" />
              <kbd class="capsule-kbd" aria-hidden="true">/</kbd>
            </button>
          )}

          <button
            type="button"
            class="capsule-icon-btn"
            aria-label={themeLabel}
            title={themeLabel}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? (
              <Sun size={16} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Moon size={16} strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          {primaryCompanyLink?.href ? (
            <a
              href={primaryCompanyLink.href}
              class="key-ember key-header"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkIcon kind={primaryCompanyLink.kind} size={14} />
              <span class="header-cta-label" dir="auto">
                {primaryCompanyLink.label}
              </span>
              <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden="true" />
            </a>
          ) : (
            <a
              href="#/projects"
              class="key-ember key-header"
              onClick={(e) => handleNavClick(e, '#/projects')}
            >
              <span>Browse</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
